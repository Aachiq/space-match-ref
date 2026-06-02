export const dynamic = 'force-dynamic';
import ResetPasswordForm from "@/components/auth/ResetPasswordForm"
import FramerMotion from "@/components/common/FramerMotion"
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {

  return generatePageMetadata(
    "Spacematch | Reset Password",
    "Reset your password securely with our easy-to-use form. Enter your email, OTP code, and new password to regain access to your account. Your security is our priority at Spacematch.",
    "/reset-password",
    "noindex, nofollow"
  );
}

export default function page() {
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-white to-stone-100 flex">
      {/* ResetPassword Form */}
      <ResetPasswordForm/>

      <div className="hidden lg:flex lg:flex-1 relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url(https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800)",
          }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <FramerMotion
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <h3 className="font-didot text-3xl mb-6 text-white">
              Luxury Furniture Awaits
            </h3>
            <p className="text-lg mb-8 text-white/90 leading-relaxed">
              Access exclusive collections, virtual showrooms, and personalized
              design consultations.
            </p>
          </FramerMotion>
        </div>
      </div>
    </div>
  )
}
