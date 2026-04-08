"use client"
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { trackEvent, identifyUser } from "@/lib/analytics";

export default function AuthCallbackClientWrapper() {

  const searchParams = useSearchParams();
  const navigate = useRouter();
  const { checkAuth } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing authentication...');
  // Prevent the callback from running more than once (checkAuth reference changes on every render)
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const handleCallback = async () => {
      const success = searchParams.get('success');
      const accessToken = searchParams.get('access_token');
      const refreshToken = searchParams.get('refresh_token');
      const userId = searchParams.get('user_id');
      const error = searchParams.get('error');
      const errorDescription = searchParams.get('error_description');

      if (error) {
        console.error('OAuth error:', error, errorDescription);
        setStatus('error');
        setMessage(errorDescription || `Authentication failed: ${error}`);
        
        // Redirect to signin with error after delay
        setTimeout(() => {
          navigate.push(`/signin?error=${error}&error_description=${encodeURIComponent(errorDescription || 'Authentication failed')}`);
        }, 3000);
        return;
      }

      if (success === 'true' && accessToken && userId) {
        try {
          // Store tokens in localStorage
          localStorage.setItem('access_token', accessToken);
          if (refreshToken) {
            localStorage.setItem('refresh_token', refreshToken);
          }
          
          // Create user object
          const user = {
            id: userId,
            // We'll get full user data from checkAuth
          };
          localStorage.setItem('user', JSON.stringify(user));

          

          await checkAuth();

          trackEvent('user_signed_in', { method: 'google' });
          identifyUser(userId);

          setStatus('success');
          setMessage('Authentication successful! Redirecting...');

          // Redirect back to the originating page (e.g. product review) or dashboard
          const returnUrl = localStorage.getItem('auth_return_url') || '/dashboard';
          localStorage.removeItem('auth_return_url');
          setTimeout(() => {
            navigate.push(returnUrl);
          }, 2000);

        } catch (error) {
          console.error('Error processing authentication:', error);
          setStatus('error');
          setMessage('Failed to process authentication');
          
          setTimeout(() => {
            navigate.push('/signin?error=processing_error');
          }, 3000);
        }
      } else {
        console.error('Invalid callback parameters');
        setStatus('error');
        setMessage('Invalid authentication response');
        
        setTimeout(() => {
          navigate.push('/signin?error=invalid_response');
        }, 3000);
      }
    };

    handleCallback();
  }, [searchParams, navigate, checkAuth]);

  return (
     <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          {status === 'loading' && (
            <div className="w-12 h-12 border-4 border-stone-200 border-t-stone-600 rounded-full animate-spin mx-auto mb-4"></div>
          )}
          {status === 'success' && (
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          )}
          {status === 'error' && (
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </div>
          )}
        </div>
        
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {status === 'loading' && 'Processing Authentication'}
          {status === 'success' && 'Authentication Successful'}
          {status === 'error' && 'Authentication Failed'}
        </h2>
        
        <p className="text-gray-600">
          {message}
        </p>
      </div>
    </div>
  )
}
