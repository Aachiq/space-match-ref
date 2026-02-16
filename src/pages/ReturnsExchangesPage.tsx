import React from 'react';
import { RotateCcw, Package, Clock, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import PageMeta from '../components/seo/PageMeta';

const ReturnsExchangesPage = () => {

  const DESCRIPTION = "Learn about our hassle-free returns and exchanges policy. Find out how to return or exchange your items, the conditions that apply, and our commitment to customer satisfaction at Marahb.";
  
  return (
    <div className="bg-white">
      <PageMeta title="Returns Exchanges"  desc={DESCRIPTION}/>
      {/* Hero Section */}
      <section className="relative py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-serif text-4xl md:text-5xl text-gray-900 mb-6">
              Returns & Exchanges
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              We want you to be completely satisfied with your purchase. Learn about our return and exchange policy.
            </p>
            <div className="text-sm text-gray-500">
              Effective Date: January 1, 2025
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Table of Contents */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-lg p-6 sticky top-24">
                <h3 className="font-serif text-xl text-gray-900 mb-4 font-bold">Contents</h3>
                <nav className="space-y-2">
                  {[
                    { id: "policy-statement", name: "Policy Statement" },
                    { id: "eligibility", name: "Return Eligibility" },
                    { id: "conditions", name: "Return Conditions" },
                    { id: "damaged", name: "Damaged or Defective" },
                    { id: "change-of-mind", name: "Change of Mind" },
                    { id: "logistics", name: "Return Logistics" },
                    { id: "refunds", name: "Refunds" },
                    { id: "vendor-responsibilities", name: "Vendor Responsibilities" },
                    { id: "disputes", name: "Dispute Resolution" },
                    { id: "deductions", name: "Deductions & Adjustments" },
                    { id: "updates", name: "Policy Updates" }
                  ].map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      {section.name}
                    </a>
                  ))}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="max-w-none">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-8">
                  <div className="flex">
                    <AlertTriangle className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div className="ml-3">
                      <p className="text-sm text-blue-700">
                        Marahb is committed to delivering a premium and reliable customer experience. All vendors must comply with this Refund & Return Policy as a condition of marketplace participation.
                      </p>
                    </div>
                  </div>
                </div>

                <section id="policy-statement" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">General Policy Statement</h2>
                  <p className="text-gray-600 leading-relaxed">
                    Marahb is committed to delivering a premium and reliable customer experience. All vendors must comply with this Refund & Return Policy as a condition of marketplace participation. Non-compliance may result in penalties, withholding of payments, or suspension from the platform.
                  </p>
                </section>

                <section id="eligibility" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Return Eligibility</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Customers may request a return within 7 days from the date of delivery for eligible products.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Returns will be accepted only for products that are:
                  </p>
                  <ul className="list-disc pl-6 mb-4 text-gray-600 space-y-2">
                    <li>Damaged upon arrival</li>
                    <li>Defective or not as described</li>
                    <li>Incorrectly supplied (wrong item, color, or size)</li>
                  </ul>
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mt-4">
                    <p className="text-sm text-amber-800">
                      <strong>Important:</strong> Custom-made, made-to-order, assembled, or clearance furniture is non-returnable unless proven to be damaged or defective upon delivery.
                    </p>
                  </div>
                </section>

                <section id="conditions" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Return Conditions</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    To be eligible for a return, items must meet the following conditions:
                  </p>
                  <ul className="list-disc pl-6 mb-4 text-gray-600 space-y-2">
                    <li>Items must be returned unused, in their original packaging, and with all original tags, manuals, and accessories intact</li>
                    <li>Proof of purchase (invoice or order confirmation) is required for all returns</li>
                    <li>Marahb reserves the right to refuse returns that do not meet these conditions</li>
                  </ul>
                </section>

                <section id="damaged" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Damaged, Defective, or Incorrect Goods</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    For damaged, defective, or incorrectly supplied items:
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <Clock className="h-6 w-6 text-black mt-1" />
                      </div>
                      <div className="ml-4">
                        <h3 className="font-medium text-gray-900 mb-2">48-Hour Notification</h3>
                        <p className="text-gray-600">
                          Customers must notify Marahb of any damaged, defective, or incorrectly supplied items within 48 hours of delivery, including clear photographic evidence.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <Package className="h-6 w-6 text-black mt-1" />
                      </div>
                      <div className="ml-4">
                        <h3 className="font-medium text-gray-900 mb-2">Collection Arrangement</h3>
                        <p className="text-gray-600">
                          Marahb will coordinate with its appointed logistics partner to arrange collection of the item from the customer's address.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <CheckCircle className="h-6 w-6 text-black mt-1" />
                      </div>
                      <div className="ml-4">
                        <h3 className="font-medium text-gray-900 mb-2">Vendor Responsibility</h3>
                        <p className="text-gray-600">
                          The vendor is responsible for all costs associated with the collection, return shipping, inspection, and any replacement or refund for such items. Vendors must cooperate fully and process replacements or refunds within 5 business days of the returned item being received and inspected.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                <section id="change-of-mind" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Customer Change of Mind</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Returns due to change of mind are only accepted if clearly stated in the product listing and platform policy.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    In such cases:
                  </p>
                  <ul className="list-disc pl-6 mb-4 text-gray-600 space-y-2">
                    <li>The customer bears the cost of return shipping</li>
                    <li>May be subject to a restocking fee, as specified at the time of purchase</li>
                    <li>The product must remain unused and in saleable condition</li>
                    <li>Marahb will coordinate the pick-up via its logistics partner and deduct all applicable shipping/restocking fees from the final refund to the customer</li>
                  </ul>
                </section>

                <section id="logistics" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Return Logistics</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    All return pickups are managed by Marahb or its designated logistics partner to ensure quality handling.
                  </p>
                  <ul className="list-disc pl-6 mb-4 text-gray-600 space-y-2">
                    <li>Neither the customer nor the vendor may independently arrange for return shipments without Marahb's written approval</li>
                    <li>Vendors are required to cooperate with all logistics arrangements and adhere to Marahb's return instructions</li>
                  </ul>
                </section>

                <section id="refunds" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Refunds</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Refunds will be processed to the original payment method after the returned item is received, inspected, and approved for return.
                  </p>
                  <div className="bg-gray-50 p-6 rounded-lg mb-4">
                    <h3 className="font-medium text-gray-900 mb-3">Refund Timeline</h3>
                    <ul className="space-y-2 text-gray-600">
                      <li className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                        <span>Marahb will initiate the refund within 7 business days following a successful inspection and approval</span>
                      </li>
                      <li className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                        <span>In cases where a replacement is agreed, the vendor must dispatch the replacement item within 7 business days of return approval</span>
                      </li>
                    </ul>
                  </div>
                </section>

                <section id="vendor-responsibilities" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Vendor Responsibilities</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendors must honor all approved return and refund requests under this policy.
                  </p>
                  <ul className="list-disc pl-6 mb-4 text-gray-600 space-y-2">
                    <li>All costs associated with the return of defective, damaged, or misdescribed products are the sole responsibility of the vendor and will be deducted from the next scheduled payout</li>
                    <li>Vendors are required to maintain accurate records of all returns and refunds and provide information promptly upon request</li>
                  </ul>
                </section>

                <section id="disputes" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Dispute Resolution</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Disputes regarding return eligibility, inspection outcomes, or refund amounts shall be escalated to Marahb for final and binding determination.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Marahb's decision in these matters will be communicated in writing and is final.
                  </p>
                </section>

                <section id="deductions" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Deductions & Adjustments</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Refund amounts and any related costs will be deducted from the vendor's upcoming payout.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Vendors will receive a full breakdown of all deductions via the monthly payout statement.
                  </p>
                </section>

                <section id="updates" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Policy Updates</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Marahb may update this Refund & Return Policy from time to time, with at least 30 days' prior written notice to vendors.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Continued use of the platform following such updates constitutes acceptance of the revised policy.
                  </p>
                </section>

                <section id="contact-returns" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Contact Us</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    For questions about returns or to initiate a return request, please contact:
                  </p>
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <p className="text-gray-900 font-medium mb-2">Marahb Customer Service</p>
                    <p className="text-gray-600 mb-1">Email: returns@marahb.com</p>
                    <p className="text-gray-600 mb-1">Phone: +971 55 274 2424</p>
                    <p className="text-gray-600 mb-1">Hours: Sunday - Thursday, 9:00 AM - 6:00 PM GST</p>
                    <p className="text-gray-600">
                      Address: Al Wasl Road, Villa 123<br />
                      Dubai, United Arab Emirates
                    </p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Return Process */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl text-gray-900 mb-4">How the Return Process Works</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Follow these simple steps to return your item
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">1</span>
              </div>
              <h3 className="font-serif text-lg text-gray-900 mb-2 font-bold">Contact Us</h3>
              <p className="text-gray-600 text-sm">
                Reach out within 7 days of delivery (48 hours for damaged items) with your order details and photos if applicable.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">2</span>
              </div>
              <h3 className="font-serif text-lg text-gray-900 mb-2 font-bold">Return Approval</h3>
              <p className="text-gray-600 text-sm">
                Our team reviews your request and approves eligible returns, then arranges pickup with our logistics partner.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">3</span>
              </div>
              <h3 className="font-serif text-lg text-gray-900 mb-2 font-bold">Item Collection</h3>
              <p className="text-gray-600 text-sm">
                Our logistics partner collects the item from your location. Ensure it's in original packaging with all accessories.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">4</span>
              </div>
              <h3 className="font-serif text-lg text-gray-900 mb-2 font-bold">Refund Processed</h3>
              <p className="text-gray-600 text-sm">
                After inspection, your refund is processed within 7 business days to your original payment method.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Important Notes */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl text-gray-900 mb-4">Important Information</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Key points to remember about our return policy
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-6">
                <RotateCcw className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">7-Day Window</h3>
              <p className="text-gray-600">
                Returns must be requested within 7 days of delivery. For damaged or defective items, notify us within 48 hours.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-6">
                <Package className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Original Condition</h3>
              <p className="text-gray-600">
                Items must be unused, in original packaging with all tags, manuals, and accessories to qualify for returns.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-6">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Non-Returnable Items</h3>
              <p className="text-gray-600">
                Custom-made, made-to-order, assembled, or clearance items cannot be returned unless damaged or defective.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Policies */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl text-gray-900 mb-4">Related Policies</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Review our other policies for complete information
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg">
              <FileText className="w-8 h-8 text-black mb-4" />
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Privacy Policy</h3>
              <p className="text-gray-600 mb-4">
                How we collect, use, and protect your personal information.
              </p>
              <a href="/privacy-policy" className="text-black font-medium hover:underline">
                Read Privacy Policy
              </a>
            </div>

            <div className="bg-white p-6 rounded-lg">
              <FileText className="w-8 h-8 text-black mb-4" />
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Terms & Conditions</h3>
              <p className="text-gray-600 mb-4">
                Our terms of service governing the use of our platform.
              </p>
              <a href="/terms-and-conditions" className="text-black font-medium hover:underline">
                Read Terms & Conditions
              </a>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg">
              <FileText className="w-8 h-8 text-black mb-4" />
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">FAQ</h3>
              <p className="text-gray-600 mb-4">
                Frequently asked questions about our platform and services.
              </p>
              <a href="/faq" className="text-black font-medium hover:underline">
                Read FAQ
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ReturnsExchangesPage;