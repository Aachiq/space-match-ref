export const dynamic = 'force-dynamic';
import { Heart, Shield, Star, ArrowLeft } from "lucide-react";
import SignUpForm from "@/components/auth/SignUpForm";
import FramerMotion from "@/components/common/FramerMotion";
import { generatePageMetadata } from "@/utils/seo";
import Link from "next/link";
import NavBar from "@/components/common/NavBar";

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Sign Up",
    "Create your Spacematch account to access exclusive luxury furniture collections, personalized recommendations, and virtual showrooms. Enjoy a seamless and secure sign-up experience with email or Google authentication.",
    "/signup",
    "noindex, nofollow",
  );
}

export default function page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-white to-stone-100 flex flex-col">
      <div className="lg:hidden"><NavBar /></div>

      <div className="flex flex-1">
        {/* Left Side - Image & Features */}
        <div className="hidden lg:flex lg:flex-1 relative">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url(https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800)",
            }}
          >
            <div className="absolute inset-0 bg-black/40" />
          </div>

          <div className="relative z-10 flex flex-col justify-center px-12 text-white">
            <FramerMotion
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <h3 className="font-didot text-3xl mb-6 text-white">
                Join the SpaceMatch Community
              </h3>
              <p className="text-lg mb-8 text-white/90 leading-relaxed">
                Become part of an exclusive community of design enthusiasts and
                luxury furniture lovers.
              </p>

              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mr-4">
                    <Star className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Exclusive Access</h4>
                    <p className="text-sm text-white/80">
                      First access to new collections and limited editions
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mr-4">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Member Benefits</h4>
                    <p className="text-sm text-white/80">
                      Special discounts and VIP customer service
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mr-4">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">
                      Design Consultation
                    </h4>
                    <p className="text-sm text-white/80">
                      Free interior design advice from our experts
                    </p>
                  </div>
                </div>
              </div>
            </FramerMotion>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="flex-1 flex flex-col">
          <Link href="/" className="hidden lg:inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 transition-colors mt-4 ml-8 self-start">
            <ArrowLeft size={15} />
            Back to SpaceMatch
          </Link>
          <SignUpForm />
        </div>
      </div>
    </div>
  );
}
