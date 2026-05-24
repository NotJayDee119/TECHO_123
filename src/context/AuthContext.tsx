// Authentication and User Context for SharedSpace Platform
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { User, ParentUser, StudentUser, LandlordUser } from '../types';
import { supabase, sendStudentInvitation, sendParentInvitation } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  registerParent: (data: RegisterParentData) => Promise<{ success: boolean; error?: string; user?: ParentUser }>;
  registerStudent: (data: RegisterStudentData) => Promise<{ success: boolean; error?: string; user?: StudentUser }>;
  registerLandlord: (data: RegisterLandlordData) => Promise<{ success: boolean; error?: string; user?: LandlordUser }>;
  verifyLandlordId: (
    landlordId: string,
    documentType: string,
    documentPhoto: string,
    businessPermitPhoto: string,
    addressProofPhoto: string
  ) => Promise<{ success: boolean; error?: string }>;
  linkStudent: (parentId: string, studentEmail: string) => Promise<{ success: boolean; error?: string }>;
  linkParent: (studentId: string, parentEmail: string) => Promise<{ success: boolean; error?: string }>;
  verifyStudentId: (studentId: string, idType: string, idPhoto: string) => Promise<{ success: boolean; error?: string }>;
  getUser: (userId: string) => Promise<User | null>;
  getAllUsers: () => Promise<User[]>;
  getParents: () => Promise<ParentUser[]>;
  getStudents: () => Promise<StudentUser[]>;
  getLandlords: () => Promise<LandlordUser[]>;
  updateUser: (userId: string, updates: Partial<User>) => Promise<void>;
}

interface RegisterParentData {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  password: string;
}

interface RegisterStudentData {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  password: string;
  parentId?: string;
  invitationToken?: string;
}

interface RegisterLandlordData {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  password: string;
  businessPermit?: File;
  propertyDocument?: File;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth state on mount and listen for auth changes
  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      // Select only the columns we know exist in the users table
      const { data, error } = await supabase
        .from('users')
        .select('id, email, first_name, last_name, phone, role, is_verified, created_at')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error loading user profile:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        
        // If user profile doesn't exist, sign out
        if (error.code === 'PGRST116') {
          console.error('User profile not found in database. Please contact support.');
          await supabase.auth.signOut();
          setUser(null);
          setIsLoading(false);
          return;
        }
        
        // For other errors, still sign out to prevent infinite loops
        console.error('Signing out due to profile load error');
        await supabase.auth.signOut();
        setUser(null);
        setIsLoading(false);
        return;
      }

      if (data) {
        // Map database fields to User type
        const userProfile: User = {
          id: data.id,
          email: data.email,
          firstName: data.first_name,
          lastName: data.last_name,
          phone: data.phone,
          role: data.role,
          createdAt: data.created_at,
          isVerified: data.is_verified || false,
        };

        // Note: Role-specific fields are stored in separate profile tables
        // (student_profiles, parent_profiles, landlord_profiles)
        // and are not loaded here to keep the users table clean

        setUser(userProfile);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const findUserById = useCallback(async (userId: string): Promise<User | null> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) return null;

      return {
        id: data.id,
        email: data.email,
        firstName: data.first_name,
        lastName: data.last_name,
        phone: data.phone,
        role: data.role,
        createdAt: data.created_at,
        isVerified: data.is_verified || false,
      };
    } catch (error) {
      console.error('Error finding user:', error);
      return null;
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setIsLoading(false);
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Check if email is verified
        if (!data.user.email_confirmed_at) {
          // Email not verified
          await supabase.auth.signOut();
          setIsLoading(false);
          return {
            success: false,
            error: 'Please verify your email address. Check your inbox for the verification link.'
          };
        }

        await loadUserProfile(data.user.id);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, error: 'Login failed' };
    } catch (error) {
      setIsLoading(false);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const registerParent = useCallback(async (data: RegisterParentData): Promise<{ success: boolean; error?: string; user?: ParentUser }> => {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
            phone: data.phone,
            role: 'parent',
          },
        },
      });

      if (authError) {
        return { success: false, error: authError.message };
      }

      if (!authData.user) {
        return { success: false, error: 'Failed to create account' };
      }

      // Create user profile (without linked_student_ids - that goes in parent_profiles)
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: data.email.toLowerCase(),
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          role: 'parent',
          is_verified: true,
          created_at: new Date().toISOString(),
        });

      if (profileError) {
        return { success: false, error: 'Failed to create profile' };
      }

      // Create parent profile
      const { error: parentProfileError } = await supabase
        .from('parent_profiles')
        .insert({
          user_id: authData.user.id,
          linked_student_ids: [],
        });

      if (parentProfileError) {
        console.error('Failed to create parent profile:', parentProfileError);
      }

      const newParent: ParentUser = {
        id: authData.user.id,
        email: data.email.toLowerCase(),
        phone: data.phone,
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'parent',
        createdAt: new Date().toISOString(),
        isVerified: true,
        linkedStudentIds: [],
      };

      // Don't set user state - user needs to verify email first
      // setUser(newParent);
      return { success: true, user: newParent };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const registerStudent = useCallback(async (data: RegisterStudentData): Promise<{ success: boolean; error?: string; user?: StudentUser }> => {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
            phone: data.phone,
            role: 'student',
          },
        },
      });

      if (authError) {
        return { success: false, error: authError.message };
      }

      if (!authData.user) {
        return { success: false, error: 'Failed to create account' };
      }

      // Create user profile (without verification fields - those go in student_profiles)
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: data.email.toLowerCase(),
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          role: 'student',
          is_verified: false,
          created_at: new Date().toISOString(),
        });

      if (profileError) {
        return { success: false, error: 'Failed to create profile' };
      }

      // Create student profile
      const { error: studentProfileError } = await supabase
        .from('student_profiles')
        .insert({
          user_id: authData.user.id,
          linked_parent_id: data.parentId || null,
          identity_verification_status: 'pending',
        });

      if (studentProfileError) {
        console.error('Failed to create student profile:', studentProfileError);
      }

      const newStudent: StudentUser = {
        id: authData.user.id,
        email: data.email.toLowerCase(),
        phone: data.phone,
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'student',
        createdAt: new Date().toISOString(),
        isVerified: false,
        linkedParentId: data.parentId,
        identityVerificationStatus: 'pending',
      };

      // Don't set user state - user needs to verify email first
      // setUser(newStudent);
      return { success: true, user: newStudent };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const registerLandlord = useCallback(async (data: RegisterLandlordData): Promise<{ success: boolean; error?: string; user?: LandlordUser }> => {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
            phone: data.phone,
            role: 'landlord',
          },
        },
      });

      if (authError) {
        return { success: false, error: authError.message };
      }

      if (!authData.user) {
        return { success: false, error: 'Failed to create account' };
      }

      let businessPermitUrl = '';
      let propertyDocumentUrl = '';

      // Upload business permit if provided (don't fail registration if upload fails)
      if (data.businessPermit) {
        try {
          const fileExt = data.businessPermit.name.split('.').pop();
          const fileName = `${authData.user.id}/business-permit-${Date.now()}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('landlord-documents')
            .upload(fileName, data.businessPermit);

          if (uploadError) {
            console.error('Business permit upload error:', uploadError);
            // Don't fail registration, just skip the upload
          } else {
            // Get public URL
            const { data: urlData } = supabase.storage
              .from('landlord-documents')
              .getPublicUrl(fileName);

            businessPermitUrl = urlData.publicUrl;
          }
        } catch (uploadErr) {
          console.error('Business permit upload exception:', uploadErr);
          // Continue registration without document
        }
      }

      // Upload property document if provided (don't fail registration if upload fails)
      if (data.propertyDocument) {
        try {
          const fileExt = data.propertyDocument.name.split('.').pop();
          const fileName = `${authData.user.id}/property-document-${Date.now()}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('landlord-documents')
            .upload(fileName, data.propertyDocument);

          if (uploadError) {
            console.error('Property document upload error:', uploadError);
            // Don't fail registration, just skip the upload
          } else {
            // Get public URL
            const { data: urlData } = supabase.storage
              .from('landlord-documents')
              .getPublicUrl(fileName);

            propertyDocumentUrl = urlData.publicUrl;
          }
        } catch (uploadErr) {
          console.error('Property document upload exception:', uploadErr);
          // Continue registration without document
        }
      }

      // Create user profile (without document fields - those go in landlord_profiles)
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: data.email.toLowerCase(),
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          role: 'landlord',
          is_verified: false,
          created_at: new Date().toISOString(),
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        return { success: false, error: `Failed to create profile: ${profileError.message}` };
      }

      // Create landlord profile (optional - don't fail if table doesn't exist)
      try {
        const { error: landlordProfileError } = await supabase
          .from('landlord_profiles')
          .insert({
            user_id: authData.user.id,
            identity_verification_status: 'pending',
            business_permit_photo: businessPermitUrl || null,
            property_document_photo: propertyDocumentUrl || null,
          });

        if (landlordProfileError) {
          console.error('Failed to create landlord profile:', landlordProfileError);
          // Don't fail registration if landlord_profiles table doesn't exist
        }
      } catch (landlordProfileErr) {
        console.error('Landlord profile table may not exist:', landlordProfileErr);
        // Continue anyway
      }

      const newLandlord: LandlordUser = {
        id: authData.user.id,
        email: data.email.toLowerCase(),
        phone: data.phone,
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'landlord',
        createdAt: new Date().toISOString(),
        isVerified: false,
        boardingHouseIds: [],
        businessPermitPhoto: businessPermitUrl,
        propertyDocumentPhoto: propertyDocumentUrl,
      };

      // Don't set user state - user needs to verify email first
      // setUser(newLandlord);
      return { success: true, user: newLandlord };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const verifyLandlordId = useCallback(async (
    landlordId: string,
    documentType: string,
    documentPhoto: string,
    businessPermitPhoto: string,
    addressProofPhoto: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!documentType || !documentPhoto || !businessPermitPhoto || !addressProofPhoto) {
      return { success: false, error: 'Please complete all required uploads.' };
    }

    try {
      // Update user profile
      const { error: userError } = await supabase
        .from('users')
        .update({
          is_verified: true,
          property_document_type: documentType,
          property_document_photo: documentPhoto,
          business_permit_photo: businessPermitPhoto,
          address_proof_photo: addressProofPhoto,
          identity_verification_status: 'verified',
        })
        .eq('id', landlordId);

      if (userError) {
        return { success: false, error: userError.message };
      }

      // Update landlord profile
      const { error: landlordError } = await supabase
        .from('landlord_profiles')
        .update({
          property_document_type: documentType,
          property_document_photo: documentPhoto,
          business_permit_photo: businessPermitPhoto,
          address_proof_photo: addressProofPhoto,
          identity_verification_status: 'verified',
        })
        .eq('user_id', landlordId);

      if (landlordError) {
        console.error('Failed to update landlord profile:', landlordError);
      }

      // Update local user state
      if (user?.id === landlordId) {
        setUser(prev => prev ? {
          ...prev,
          isVerified: true,
          propertyDocumentType: documentType as LandlordUser['propertyDocumentType'],
          propertyDocumentPhoto: documentPhoto,
          businessPermitPhoto,
          addressProofPhoto,
          identityVerificationStatus: 'verified',
        } as LandlordUser : null);
      }

      return { success: true };
    } catch (error) {
      console.error('Verification error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, [user]);

  const linkStudent = useCallback(
    async (parentId: string, studentEmail: string): Promise<{ success: boolean; error?: string }> => {
      if (!user || user.role !== 'parent') {
        return { success: false, error: 'You must be signed in as a parent to link a student.' };
      }
      const parentName = `${user.firstName} ${user.lastName}`.trim() || user.email;
      const result = await sendStudentInvitation(parentId, user.email, parentName, studentEmail);
      if (!result.success) {
        return { success: false, error: result.error || 'Failed to send invitation' };
      }
      return { success: true };
    },
    [user]
  );

  const linkParent = useCallback(
    async (studentId: string, parentEmail: string): Promise<{ success: boolean; error?: string }> => {
      if (!user || user.role !== 'student') {
        return { success: false, error: 'You must be signed in as a student to link a parent.' };
      }
      const studentName = `${user.firstName} ${user.lastName}`.trim() || user.email;
      const result = await sendParentInvitation(studentId, user.email, studentName, parentEmail);
      if (!result.success) {
        return { success: false, error: result.error || 'Failed to send invitation' };
      }
      return { success: true };
    },
    [user]
  );

  const verifyStudentId = useCallback(async (
    studentId: string,
    idType: string,
    idPhoto: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Update user profile
      const { error: userError } = await supabase
        .from('users')
        .update({
          is_verified: true,
          government_id_type: idType,
          government_id_photo: idPhoto,
          identity_verification_status: 'verified',
        })
        .eq('id', studentId);

      if (userError) {
        return { success: false, error: userError.message };
      }

      // Update student profile
      const { error: studentError } = await supabase
        .from('student_profiles')
        .update({
          government_id_type: idType,
          government_id_photo: idPhoto,
          identity_verification_status: 'verified',
        })
        .eq('user_id', studentId);

      if (studentError) {
        console.error('Failed to update student profile:', studentError);
      }

      // Update current user if it's the student being verified
      if (user?.id === studentId) {
        setUser(prev => prev ? {
          ...prev,
          isVerified: true,
          governmentIdType: idType as StudentUser['governmentIdType'],
          governmentIdPhoto: idPhoto,
          identityVerificationStatus: 'verified',
        } as StudentUser : null);
      }

      return { success: true };
    } catch (error) {
      console.error('Verification error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, [user]);

  const getUser = useCallback(async (userId: string): Promise<User | null> => {
    return await findUserById(userId);
  }, [findUserById]);

  const getAllUsers = useCallback(async (): Promise<User[]> => {
    try {
      // Select only the columns we need
      const { data, error } = await supabase
        .from('users')
        .select('id, email, first_name, last_name, phone, role, is_verified, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching users:', error);
        return [];
      }

      if (!data) return [];

      return data.map(d => ({
        id: d.id,
        email: d.email,
        firstName: d.first_name,
        lastName: d.last_name,
        phone: d.phone,
        role: d.role,
        createdAt: d.created_at,
        isVerified: d.is_verified || false,
      }));
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  }, []);

  const getParents = useCallback(async (): Promise<ParentUser[]> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'parent');

      if (error) throw error;

      return data.map(d => ({
        id: d.id,
        email: d.email,
        firstName: d.first_name,
        lastName: d.last_name,
        phone: d.phone,
        role: 'parent',
        createdAt: d.created_at,
        isVerified: d.is_verified || false,
        linkedStudentIds: d.linked_student_ids || [],
      }));
    } catch (error) {
      console.error('Error fetching parents:', error);
      return [];
    }
  }, []);

  const getStudents = useCallback(async (): Promise<StudentUser[]> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'student');

      if (error) throw error;

      return data.map(d => ({
        id: d.id,
        email: d.email,
        firstName: d.first_name,
        lastName: d.last_name,
        phone: d.phone,
        role: 'student',
        createdAt: d.created_at,
        isVerified: d.is_verified || false,
        linkedParentId: d.linked_parent_id,
        identityVerificationStatus: d.identity_verification_status || 'pending',
        governmentIdType: d.government_id_type,
        governmentIdPhoto: d.government_id_photo,
      }));
    } catch (error) {
      console.error('Error fetching students:', error);
      return [];
    }
  }, []);

  const getLandlords = useCallback(async (): Promise<LandlordUser[]> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'landlord');

      if (error) throw error;

      return data.map(d => ({
        id: d.id,
        email: d.email,
        firstName: d.first_name,
        lastName: d.last_name,
        phone: d.phone,
        role: 'landlord',
        createdAt: d.created_at,
        isVerified: d.is_verified || false,
        boardingHouseIds: d.boarding_house_ids || [],
        identityVerificationStatus: d.identity_verification_status || 'pending',
        propertyDocumentType: d.property_document_type,
        propertyDocumentPhoto: d.property_document_photo,
        businessPermitPhoto: d.business_permit_photo,
        addressProofPhoto: d.address_proof_photo,
      }));
    } catch (error) {
      console.error('Error fetching landlords:', error);
      return [];
    }
  }, []);

  const updateUser = useCallback(async (userId: string, updates: Partial<User>) => {
    try {
      // Convert camelCase to snake_case for database
      const dbUpdates: Record<string, any> = {};
      Object.entries(updates).forEach(([key, value]) => {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        dbUpdates[snakeKey] = value;
      });

      const { error } = await supabase
        .from('users')
        .update(dbUpdates)
        .eq('id', userId);

      if (error) throw error;

      // Update local user state if it's the current user
      if (user?.id === userId) {
        setUser(prev => prev ? { ...prev, ...updates } : null);
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  }, [user]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    registerParent,
    registerStudent,
    registerLandlord,
    verifyLandlordId,
    linkStudent,
    linkParent,
    verifyStudentId,
    getUser,
    getAllUsers,
    getParents,
    getStudents,
    getLandlords,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
