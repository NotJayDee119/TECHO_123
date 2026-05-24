import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ?? 'https://bxvxtaseugsbhzwgceqi.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  'sb_publishable_xG7Pb6B8QUFnkVa-MR5vNw_9yMsCP_h';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Types for parent invitations
export interface ParentInvitation {
  id: string;
  student_id: string;
  student_email: string;
  student_name: string;
  parent_email: string;
  invitation_token: string;
  status: 'pending' | 'accepted' | 'expired';
  created_at: string;
  expires_at: string;
}

// Types for student invitations (parent → student)
export interface StudentInvitation {
  id: string;
  parent_id: string;
  parent_email: string;
  parent_name: string;
  student_email: string;
  invitation_token: string;
  status: 'pending' | 'accepted' | 'expired';
  created_at: string;
  expires_at: string;
  accepted_at?: string | null;
  accepted_by?: string | null;
}

// Send parent invitation
export async function sendParentInvitation(
  studentId: string,
  studentEmail: string,
  studentName: string,
  parentEmail: string
): Promise<{ success: boolean; error?: string; invitationId?: string }> {
  try {
    // Generate a unique invitation token
    const invitationToken = crypto.randomUUID();
    
    // Set expiration to 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Insert invitation into database
    const { data, error } = await supabase
      .from('parent_invitations')
      .insert({
        student_id: studentId,
        student_email: studentEmail,
        student_name: studentName,
        parent_email: parentEmail,
        invitation_token: invitationToken,
        status: 'pending',
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating invitation:', error);
      return { success: false, error: error.message };
    }

    // Send invitation email via Supabase Edge Function or your email service
    const invitationLink = `${window.location.origin}/parent/accept-invitation?token=${invitationToken}`;
    
    // For now, we'll use Supabase's built-in email functionality
    // You can also integrate with SendGrid, Resend, or other email services
    const { error: emailError } = await supabase.functions.invoke('send-parent-invitation', {
      body: {
        parentEmail,
        studentName,
        invitationLink,
      },
    });

    if (emailError) {
      console.warn('Email sending failed, but invitation created:', emailError);
      // Don't fail the whole process if email fails
    }

    return { success: true, invitationId: data.id };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

// Verify invitation token
export async function verifyInvitationToken(token: string): Promise<{
  valid: boolean;
  invitation?: ParentInvitation;
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('parent_invitations')
      .select('*')
      .eq('invitation_token', token)
      .eq('status', 'pending')
      .single();

    if (error || !data) {
      return { valid: false, error: 'Invalid or expired invitation' };
    }

    // Check if invitation has expired
    const expiresAt = new Date(data.expires_at);
    if (expiresAt < new Date()) {
      // Update status to expired
      await supabase
        .from('parent_invitations')
        .update({ status: 'expired' })
        .eq('id', data.id);

      return { valid: false, error: 'This invitation has expired' };
    }

    return { valid: true, invitation: data };
  } catch (error) {
    console.error('Error verifying token:', error);
    return { valid: false, error: 'An error occurred while verifying the invitation' };
  }
}

// Accept invitation and create parent account
export async function acceptInvitation(
  token: string,
  parentData: {
    firstName: string;
    lastName: string;
    phone: string;
    password: string;
  }
): Promise<{ success: boolean; error?: string; parentId?: string }> {
  try {
    // Verify the invitation first
    const verification = await verifyInvitationToken(token);
    if (!verification.valid || !verification.invitation) {
      return { success: false, error: verification.error };
    }

    const invitation = verification.invitation;

    // Create parent user account in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: invitation.parent_email,
      password: parentData.password,
      options: {
        data: {
          first_name: parentData.firstName,
          last_name: parentData.lastName,
          phone: parentData.phone,
          role: 'parent',
          linked_student_id: invitation.student_id,
        },
      },
    });

    if (authError) {
      console.error('Auth error:', authError);
      return { success: false, error: authError.message };
    }

    if (!authData.user) {
      return { success: false, error: 'Failed to create user account' };
    }

    // Create parent profile in your database
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: invitation.parent_email,
        first_name: parentData.firstName,
        last_name: parentData.lastName,
        phone: parentData.phone,
        role: 'parent',
        linked_student_ids: [invitation.student_id],
        created_at: new Date().toISOString(),
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
      return { success: false, error: 'Failed to create parent profile' };
    }

    // Update invitation status to accepted
    await supabase
      .from('parent_invitations')
      .update({ status: 'accepted' })
      .eq('id', invitation.id);

    // Update student record to link with parent
    await supabase
      .from('users')
      .update({ linked_parent_id: authData.user.id })
      .eq('id', invitation.student_id);

    return { success: true, parentId: authData.user.id };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

// ============================================
// Parent → Student linking
// ============================================

/**
 * Send a parent → student invitation. If a user already exists with the
 * given email and role 'student', they are linked directly. Otherwise an
 * invitation row is created and an email link is generated.
 */
export async function sendStudentInvitation(
  parentId: string,
  parentEmail: string,
  parentName: string,
  studentEmail: string
): Promise<{
  success: boolean;
  error?: string;
  alreadyLinked?: boolean;
  linkedStudentId?: string;
  invitationId?: string;
  invitationLink?: string;
}> {
  try {
    const normalizedEmail = studentEmail.trim().toLowerCase();

    // 1. If a student account already exists with this email, link directly.
    const { data: existingStudent } = await supabase
      .from('users')
      .select('id, email, role, linked_parent_id')
      .ilike('email', normalizedEmail)
      .eq('role', 'student')
      .maybeSingle();

    if (existingStudent) {
      if (existingStudent.linked_parent_id && existingStudent.linked_parent_id === parentId) {
        return { success: true, alreadyLinked: true, linkedStudentId: existingStudent.id };
      }

      // Link student → parent.
      const { error: linkError } = await supabase
        .from('users')
        .update({ linked_parent_id: parentId })
        .eq('id', existingStudent.id);
      if (linkError) {
        return { success: false, error: linkError.message };
      }

      // Append student id to parent's linked_student_ids array.
      const { data: parentRow } = await supabase
        .from('users')
        .select('linked_student_ids')
        .eq('id', parentId)
        .maybeSingle();

      const current: string[] = Array.isArray(parentRow?.linked_student_ids)
        ? (parentRow!.linked_student_ids as string[])
        : [];
      if (!current.includes(existingStudent.id)) {
        await supabase
          .from('users')
          .update({ linked_student_ids: [...current, existingStudent.id] })
          .eq('id', parentId);
      }

      return { success: true, linkedStudentId: existingStudent.id };
    }

    // 2. Otherwise create an invitation.
    const invitationToken = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const { data, error } = await supabase
      .from('student_invitations')
      .insert({
        parent_id: parentId,
        parent_email: parentEmail,
        parent_name: parentName,
        student_email: normalizedEmail,
        invitation_token: invitationToken,
        status: 'pending',
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    const invitationLink = `${window.location.origin}/student/accept-invitation?token=${invitationToken}`;
    return { success: true, invitationId: data.id, invitationLink };
  } catch (error) {
    console.error('sendStudentInvitation error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

export async function verifyStudentInvitationToken(token: string): Promise<{
  valid: boolean;
  invitation?: StudentInvitation;
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('student_invitations')
      .select('*')
      .eq('invitation_token', token)
      .eq('status', 'pending')
      .single();

    if (error || !data) {
      return { valid: false, error: 'Invalid or expired invitation' };
    }

    const expiresAt = new Date(data.expires_at);
    if (expiresAt < new Date()) {
      await supabase
        .from('student_invitations')
        .update({ status: 'expired' })
        .eq('id', data.id);
      return { valid: false, error: 'This invitation has expired' };
    }

    return { valid: true, invitation: data };
  } catch (error) {
    console.error('verifyStudentInvitationToken error:', error);
    return { valid: false, error: 'An error occurred while verifying the invitation' };
  }
}

export async function acceptStudentInvitation(
  token: string,
  studentData: {
    firstName: string;
    lastName: string;
    phone: string;
    password: string;
  }
): Promise<{ success: boolean; error?: string; studentId?: string }> {
  try {
    const verification = await verifyStudentInvitationToken(token);
    if (!verification.valid || !verification.invitation) {
      return { success: false, error: verification.error };
    }

    const invitation = verification.invitation;
    const studentEmail = invitation.student_email;

    // Create the student auth account.
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: studentEmail,
      password: studentData.password,
      options: {
        data: {
          first_name: studentData.firstName,
          last_name: studentData.lastName,
          phone: studentData.phone,
          role: 'student',
          linked_parent_id: invitation.parent_id,
        },
      },
    });

    if (authError) {
      return { success: false, error: authError.message };
    }
    if (!authData.user) {
      return { success: false, error: 'Failed to create user account' };
    }

    const studentId = authData.user.id;

    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: studentId,
        email: studentEmail,
        first_name: studentData.firstName,
        last_name: studentData.lastName,
        phone: studentData.phone,
        role: 'student',
        linked_parent_id: invitation.parent_id,
        is_verified: false,
        identity_verification_status: 'pending',
        created_at: new Date().toISOString(),
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
      return { success: false, error: 'Failed to create student profile' };
    }

    await supabase.from('student_profiles').insert({
      user_id: studentId,
      identity_verification_status: 'pending',
    });

    await supabase
      .from('student_invitations')
      .update({
        status: 'accepted',
        accepted_at: new Date().toISOString(),
        accepted_by: studentId,
      })
      .eq('id', invitation.id);

    // Add this student to the parent's linked_student_ids.
    const { data: parentRow } = await supabase
      .from('users')
      .select('linked_student_ids')
      .eq('id', invitation.parent_id)
      .maybeSingle();
    const current: string[] = Array.isArray(parentRow?.linked_student_ids)
      ? (parentRow!.linked_student_ids as string[])
      : [];
    if (!current.includes(studentId)) {
      await supabase
        .from('users')
        .update({ linked_student_ids: [...current, studentId] })
        .eq('id', invitation.parent_id);
    }

    return { success: true, studentId };
  } catch (error) {
    console.error('acceptStudentInvitation error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}
