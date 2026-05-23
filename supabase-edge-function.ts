// Supabase Edge Function: send-parent-invitation
// Deploy this to Supabase Edge Functions
// Path: supabase/functions/send-parent-invitation/index.ts

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface InvitationRequest {
  parentEmail: string;
  studentName: string;
  invitationLink: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { parentEmail, studentName, invitationLink }: InvitationRequest = await req.json();

    // Validate input
    if (!parentEmail || !studentName || !invitationLink) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Option 1: Use Resend (recommended)
    // Sign up at https://resend.com and get your API key
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    
    if (RESEND_API_KEY) {
      const emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: 'SharedSpace <noreply@yourdomain.com>',
          to: [parentEmail],
          subject: `${studentName} invited you to join SharedSpace`,
          html: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Parent Invitation</title>
              </head>
              <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                  <h1 style="color: white; margin: 0; font-size: 28px;">SharedSpace</h1>
                </div>
                
                <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                  <h2 style="color: #333; margin-top: 0;">You've Been Invited!</h2>
                  
                  <p style="font-size: 16px; color: #555;">
                    <strong>${studentName}</strong> has invited you to create a parent account on SharedSpace.
                  </p>
                  
                  <p style="font-size: 16px; color: #555;">
                    As a parent, you'll be able to:
                  </p>
                  
                  <ul style="font-size: 15px; color: #555; line-height: 1.8;">
                    <li>Monitor your student's accommodation</li>
                    <li>Track payment history</li>
                    <li>View booking details</li>
                    <li>Stay connected with your student</li>
                  </ul>
                  
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${invitationLink}" 
                       style="display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                      Accept Invitation
                    </a>
                  </div>
                  
                  <p style="font-size: 14px; color: #777; margin-top: 30px;">
                    This invitation will expire in 7 days. If you didn't expect this invitation, you can safely ignore this email.
                  </p>
                  
                  <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                  
                  <p style="font-size: 12px; color: #999; text-align: center;">
                    © ${new Date().getFullYear()} SharedSpace. All rights reserved.
                  </p>
                </div>
              </body>
            </html>
          `,
        }),
      });

      if (!emailResponse.ok) {
        const error = await emailResponse.text();
        console.error('Resend API error:', error);
        throw new Error('Failed to send email via Resend');
      }

      return new Response(
        JSON.stringify({ success: true, message: 'Invitation email sent successfully' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Option 2: Use SendGrid
    const SENDGRID_API_KEY = Deno.env.get('SENDGRID_API_KEY');
    
    if (SENDGRID_API_KEY) {
      const emailResponse = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SENDGRID_API_KEY}`,
        },
        body: JSON.stringify({
          personalizations: [{
            to: [{ email: parentEmail }],
            subject: `${studentName} invited you to join SharedSpace`,
          }],
          from: { email: 'noreply@yourdomain.com', name: 'SharedSpace' },
          content: [{
            type: 'text/html',
            value: `
              <h2>You've Been Invited!</h2>
              <p><strong>${studentName}</strong> has invited you to create a parent account on SharedSpace.</p>
              <p><a href="${invitationLink}" style="display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px;">Accept Invitation</a></p>
              <p>This invitation will expire in 7 days.</p>
            `,
          }],
        }),
      });

      if (!emailResponse.ok) {
        throw new Error('Failed to send email via SendGrid');
      }

      return new Response(
        JSON.stringify({ success: true, message: 'Invitation email sent successfully' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // If no email service is configured, return success but log warning
    console.warn('No email service configured. Invitation created but email not sent.');
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Invitation created (email service not configured)',
        warning: 'Please configure RESEND_API_KEY or SENDGRID_API_KEY'
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
