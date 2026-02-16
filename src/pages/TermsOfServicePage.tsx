import React from 'react';
import { FileText, Scale, AlertCircle } from 'lucide-react';
import PageMeta from '../components/seo/PageMeta';

const TermsOfServicePage = () => {

  const DESCRIPTION = "Review the Terms of Service for vendors on the Marahb platform, outlining the rules and guidelines for using our services, including product listings, orders, payments, delivery, compliance, and more.";
  
  return (
    <div className="bg-white">
      <PageMeta title="Terms Of Service" desc={DESCRIPTION}/>
      {/* Hero Section */}
      <section className="relative py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-serif text-4xl md:text-5xl text-gray-900 mb-6">
              Terms and Conditions
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Please read these terms carefully before using the Marahb platform. By accessing our services, you agree to be bound by these terms.
            </p>
            <div className="text-sm text-gray-500">
              Last Updated: January 1, 2025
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
                    { id: "platform-access", name: "Platform Access" },
                    { id: "products", name: "Products" },
                    { id: "orders", name: "Product Orders" },
                    { id: "delivery", name: "Delivery & Installation" },
                    { id: "fees", name: "Fees & Payments" },
                    { id: "tax", name: "Tax" },
                    { id: "loyalty", name: "Loyalty Program" },
                    { id: "compliance", name: "Compliance" },
                    { id: "trademarks", name: "Trademarks" },
                    { id: "liability", name: "Product Liability" },
                    { id: "warranties", name: "Warranties" },
                    { id: "termination", name: "Termination" },
                    { id: "governing-law", name: "Governing Law" }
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
                    <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div className="ml-3">
                      <p className="text-sm text-blue-700">
                        These Terms and Conditions govern the relationship between Marahb and vendors operating on the Marahb platform. Customers should refer to our separate Customer Terms of Service.
                      </p>
                    </div>
                  </div>
                </div>

                <section id="platform-access" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Platform Access Agreement</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Marahb operates an online marketplace for the sale of furniture in the UAE and Gulf Co-operation Council countries. By becoming a vendor on our platform, you agree to these Terms and Conditions.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    All vendors must provide complete and accurate business details including full company name, address, and registration number as per trade license. Products to be promoted on the Platform shall be detailed in separate documentation and regularly reviewed by both parties.
                  </p>
                </section>

                <section id="products" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">The Products</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendors agree to meet all customer orders for Products on the Platform in accordance with agreed delivery terms. All Products must be:
                  </p>
                  <ul className="list-disc pl-6 mb-4 text-gray-600 space-y-2">
                    <li>Sourced, manufactured, packed, supplied and installed in accordance with Good Industry Practice</li>
                    <li>In compliance with Product specifications and all Applicable Laws</li>
                    <li>Of satisfactory quality and fit for consumption by the general public</li>
                    <li>Delivered free of defects caused by poor workmanship or quality of materials</li>
                  </ul>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendors may make changes to Product specifications provided the changes do not adversely affect quality, with notice to Marahb as soon as reasonably practicable.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    In the event of a defective Product, Vendors must provide written notice to Marahb with details of the defect and replace the Product within 20 days. For Product recalls, Marahb shall assist in notification, but costs and control remain with the Vendor.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Vendors must provide minimum three months prior written notice of any Products intended for discontinuation, and maintain accurate, complete, and up-to-date listings including Product descriptions, images, specifications, pricing, and stock levels.
                  </p>
                </section>

                <section id="orders" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Product Orders</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Payment confirmation from the end customer creates a purchase order with a unique identification number and email notification to the Vendor, allowing Products to be prepared for delivery from the relevant warehouse.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Each purchase order shall state: the delivery and installation date, and delivery location. Vendors must ensure purchase order numbers are referenced in all subsequent correspondence relating to the Products and end-customer.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Products ordered shall meet relevant specifications, be delivered by the Vendor on the delivery date at the delivery location, and be fully installed, operational and functional. Delivery and installation takes place during normal business hours unless agreed otherwise in writing.
                  </p>
                </section>

                <section id="delivery" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Product Transport, Installation & Returns</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendors must ensure Products are manufactured in accordance with Good Industry Standards, properly stored, packed, secured and transported to reach their destination in good condition.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Installation must be performed by qualified technicians in a workmanlike manner according to manufacturer specifications and all Applicable Laws. Vendors shall provide all tools and ancillary equipment necessary for proper installation at no additional charge.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Each delivery must be accompanied by a delivery note showing the purchase order number, Product type and specifications, and operating and maintenance manuals. Delivery is completed upon sign-off by the end customer.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    For late deliveries beyond the stated period without valid cause, Marahb may impose penalties or service credits, reassign orders to alternative vendors, or suspend/terminate Vendor's account after repeated violations.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Non-conforming Products will be replaced at Vendor's cost or the end customer provided with a full refund. Vendors must accept eligible returns within 7 days and promptly process refunds and/or replacements. All costs associated with returns of defective, damaged, or misdescribed Products are the Vendor's responsibility.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Disputes regarding returns shall be resolved by Marahb acting reasonably, whose decision shall be final and binding. Repeated quality issues may result in penalties, suspended listings, or account termination.
                  </p>
                </section>

                <section id="fees" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Fees Payable to Marahb</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Marahb charges a flat 15% commission on the gross sales value of each transaction processed through the Platform (excluding VAT and shipping costs).
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Example: If a Product sells for AED 10,000 (excluding VAT/shipping), Marahb will deduct AED 1,500 as commission and remit AED 8,500 to the Vendor.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Marahb reserves the right to amend its pricing structure on 30 days prior written notice to the Vendor. All fees are non-refundable unless otherwise stated. Continued use of the platform constitutes acceptance of revised fees.
                  </p>
                </section>

                <section id="payments" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Payment to Vendor</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Marahb shall remit payment of net sales proceeds (after deduction of fees, commissions, refunds, chargebacks, and applicable taxes) to Vendor's designated account on a bi-weekly basis.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Transactions that remain pending due to disputes, returns, or other unresolved issues at the payout cutoff will be carried over and processed in the next payout cycle.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Vendors have access to a monthly statement via the Marahb Vendor Dashboard showing amounts paid out and any penalties/deductions. If Marahb disputes any invoice item, the undisputed part shall be paid, with both parties using reasonable endeavours to settle disputed amounts. Marahb may set off any liability of the Vendor against any liability of Marahb to the Vendor.
                  </p>
                </section>

                <section id="tax" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Tax</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    The Vendor is solely responsible for the collection, remittance and payments of any or all taxes, charges, levies, assessments and other fees imposed by governmental authorities in respect of the purchase, sale, importation, or distribution of Products.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Unless otherwise agreed and stated on the Platform, all amounts for the sale of Products are inclusive of any value added tax, sales tax or equivalent tax.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Vendors must ensure compliance with all UAE Federal Tax Authority (FTA) requirements, GCC tax requirements and any other relevant tax laws. Marahb may withhold or deduct taxes as required by law and provide Vendor with reasonable documentation. Vendor shall indemnify Marahb against all claims or penalties arising from Vendor's failure to comply with tax obligations.
                  </p>
                </section>

                <section id="loyalty" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Customer Loyalty Program</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor expressly acknowledges that Marahb shall be permitted to operate its customer loyalty scheme ("Ro'ya") and issue points and rewards to end customers.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor agrees to bear the cost of any customer credits, points, or discounts per the Loyalty Program Terms. Vendor's participation is mandatory if listed as a condition of platform usage.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Ro'ya shall be owned, operated and managed by Marahb. In the event of any dispute or disagreement in relation to Ro'ya, the final resolution and decision shall be made by Marahb.
                  </p>
                </section>

                <section id="compliance" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Compliance with Laws and Policies</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Each Party shall comply with all Applicable Laws relating to its activities under this Agreement, as they may change from time to time, and with any conditions in applicable licences, registrations, permits and approvals.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendors are responsible for and must comply with all laws affecting the manufacture, sale, packaging and labelling of Products within the Territory, and for obtaining necessary import licences, permits, customs duties, clearance charges, taxes, brokers' fees and other amounts payable in connection with importation and delivery of Products.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor agrees not to engage in any fraudulent, deceptive, abusive conduct, or conduct in violation of applicable laws, including listing prohibited, counterfeit, or unsafe Products, manipulating reviews or ratings, or misrepresenting products or business credentials.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Marahb may immediately suspend or terminate Vendor's account and withhold payments if misconduct is suspected. Vendor must cooperate fully in any investigation. Vendor affirms all registration information is accurate, current, and complete, and will promptly notify Marahb of any material changes.
                  </p>
                </section>

                <section id="trademarks" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Trademarks</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor grants to Marahb the right to use the Trade Marks on its Platform in the promotion, advertisement and sale of Products, subject to and for the duration of this Agreement. Marahb shall market and sell Products only under the Trade Marks.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Each Party shall promptly notify the other of any infringement or suspected infringement of Trade Marks or any claim that any Product infringes third party rights. The Vendor shall decide what action to take, conduct and have sole control over any consequent action, pay all costs, and be entitled to all damages and sums awarded.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor is solely responsible for registration and maintenance of marks or designs relating to Products. Marahb shall not obtain or register any trade marks similar to the Trade Marks.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Upon termination, Marahb will immediately stop using all or any part of the Trade Marks. No rights or obligations in respect of Intellectual Property Rights other than those expressly stated are granted or to be implied.
                  </p>
                </section>

                <section id="liability" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Product Liability and Insurance</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor shall indemnify Marahb against any liability incurred in respect of damage to property, death or personal injury arising from any fault or defect in materials or workmanship of Products, and any reasonable costs, claims, demands and expenses arising from that liability, except to the extent the liability arises from action or omission of Marahb.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Marahb shall, upon becoming aware of a matter which may result in a claim, give Vendor written notice of details, allow Vendor exclusive conduct of proceedings, and not admit liability or settle without Vendor's consent.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor shall maintain product liability insurance with a reputable insurer for any and all liability for claims that Products are faulty or defective, and provide a copy of the insurance policy to Marahb on request.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Vendor shall maintain appropriate, up-to-date and accurate records to enable immediate recall of any Products or batches from retail or wholesale markets, including records of deliveries to end customers with purchase order numbers, delivery dates, names and addresses.
                  </p>
                </section>

                <section id="warranties" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Warranties & Indemnities</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor warrants that all Products will comply with specifications and Applicable Laws, be manufactured in accordance with Good Industry Practice, be of satisfactory quality and fit for consumption by the general public, and be delivered free of defects.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Vendor warrants it has obtained and shall maintain all licenses, permissions, authorizations, consents and permits required to operate in the Territory, and is authorized to manufacture, market, distribute and sell Products in accordance with Applicable Laws.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Vendor shall indemnify and hold Marahb harmless from any Liabilities resulting from material breach of this Agreement which has caused actual loss, breach of Product warranty, any third party claim for breach of intellectual property rights in relation to Products, or any regulatory fine for Product failing to meet warranty requirements.
                  </p>
                </section>

                <section id="limitation" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Limitation of Liability</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    The Parties expressly exclude the right to claim indirect, special, consequential or punitive damages.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    To the extent permitted by Applicable Laws, liability of either Party under this Agreement shall be limited as agreed between the parties. The limitation shall not apply where the Product has caused death or personal injury, either Party has breached through gross negligence, wilful default or fraud, or a third party makes an Intellectual Property infringement claim against Marahb in relation to Products.
                  </p>
                </section>

                <section id="termination" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Termination</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Either Party may terminate this Agreement on providing 30 days prior written notice.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Either Party may terminate with immediate effect by written notice if the other Party commits a material breach and fails to remedy within ten Business Days of being notified, repeatedly breaches terms, takes any step toward administration or liquidation, suspends or threatens to suspend or cease business, or experiences financial deterioration placing capability to fulfill obligations in jeopardy.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    A court order is not required to give effect to termination. Certain clauses shall survive and continue in full force after termination.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Termination shall not affect any rights and remedies that have accrued as at termination, including the right to claim damages in respect of any breach which existed at or before termination.
                  </p>
                </section>

                <section id="confidentiality" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Confidentiality</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Each Party undertakes not to disclose the other Party's Confidential Information during the Agreement and for two years after termination, except to employees, officers, representatives or advisers who need to know for carrying out obligations, or as required by law.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Each Party shall ensure Recipients comply with confidentiality obligations. Confidentiality obligations do not apply to information in the public domain other than through breach, shown to have been known before disclosure, or lawfully obtained from another source.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    No Party shall use the other Party's Confidential Information except to perform obligations under this Agreement. Each Party shall maintain Good Industry Standard policies, procedures, training and programs to ensure employees can identify and handle confidential information appropriately.
                  </p>
                </section>

                <section id="governing-law" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Governing Law and Jurisdiction</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    This Agreement and any disputes or claims arising from its subject matter or formation (including non-contractual disputes or claims) are governed by and construed in accordance with the laws of the Dubai International Finance Centre (DIFC).
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Each party irrevocably agrees that the courts of the DIFC shall have exclusive jurisdiction to settle any dispute or claim (including non-contractual disputes or claims) arising out of or in connection with this Agreement or its subject matter or formation.
                  </p>
                </section>

                <section id="general" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">General Provisions</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    <strong>Variation:</strong> No amendments or variations to this Agreement shall be effective unless made in writing and signed by duly authorized representatives of the Parties.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    <strong>Assignment:</strong> Neither Party shall assign, transfer, or deal with any rights and obligations without prior written consent, except either Party may assign to a person to which it transfers that part of its business to which this Agreement relates, provided the assignee undertakes in writing to be bound by the assignor's obligations.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    <strong>Force Majeure:</strong> If a Party is prevented, hindered or delayed by a Force Majeure Event, it shall not be in breach or liable for failure or delay in performance. The Affected Party shall notify the other Party and use reasonable endeavours to mitigate the effect.
                  </p>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    <strong>Relationship:</strong> Vendor and Marahb shall be independent contractors. Nothing in this Agreement makes either Party an agent, legal representative, subsidiary, joint venturer, partner, fiduciary, employee or servant of the other. Neither Party shall act on behalf of the other without prior written consent.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    <strong>No Waiver:</strong> Failure to exercise or enforce any right shall not be deemed a waiver of such right or prevent exercise or enforcement of any right.
                  </p>
                </section>

                <section id="contact-terms" className="mb-12">
                  <h2 className="font-serif text-2xl text-gray-900 mb-4 font-bold">Contact Us</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    For questions regarding these Terms and Conditions, please contact:
                  </p>
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <p className="text-gray-900 font-medium mb-2">Marahb Luxury Furniture</p>
                    <p className="text-gray-600 mb-1">Email: legal@marahb.com</p>
                    <p className="text-gray-600 mb-1">Phone: +971 55 274 2424</p>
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

      {/* Key Points */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl text-gray-900 mb-4">Key Terms Summary</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Important highlights from our vendor agreement
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-6">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">15% Commission</h3>
              <p className="text-gray-600">
                Flat commission on gross sales value, with bi-weekly payments to vendors after deductions.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-6">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">DIFC Jurisdiction</h3>
              <p className="text-gray-600">
                All disputes governed by Dubai International Finance Centre laws and courts.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-6">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">30 Days Notice</h3>
              <p className="text-gray-600">
                Either party may terminate with 30 days written notice for voluntary termination.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Policies */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl text-gray-900 mb-4">Related Policies</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Review our other policies for complete information
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-6 rounded-lg">
              <FileText className="w-8 h-8 text-black mb-4" />
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Privacy Policy</h3>
              <p className="text-gray-600 mb-4">
                How we collect, use, and protect your personal information.
              </p>
              <a href="/privacy-policy" className="text-black font-medium hover:underline">
                Read Privacy Policy
              </a>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg">
              <FileText className="w-8 h-8 text-black mb-4" />
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Returns & Exchanges</h3>
              <p className="text-gray-600 mb-4">
                Information about our return process and refund policies.
              </p>
              <a href="/returns-exchanges" className="text-black font-medium hover:underline">
                Read Returns Policy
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

export default TermsOfServicePage;