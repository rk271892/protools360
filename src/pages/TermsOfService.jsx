import React from 'react';
import { Helmet } from 'react-helmet';
import { FileText, AlertCircle, Scale, UserCheck, Ban, Shield } from 'lucide-react';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-[#050506] text-[#e2e2e4]">
      <Helmet>
        <title>Terms of Service - ProTools360</title>
        <meta name="description" content="ProTools360 Terms of Service - Read our terms and conditions for using our online tools and services." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://protools360.com/terms-of-service" />
      </Helmet>

      <div className="max-w-4xl mx-auto px-4 py-16 md:py-24">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-12 h-12 text-violet-500" />
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Terms of Service</h1>
          </div>
          <p className="text-zinc-400 text-sm">Last Updated: January 11, 2026</p>
        </div>

        <div className="space-y-8 text-zinc-300 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Scale className="w-6 h-6 text-blue-500" />
              Agreement to Terms
            </h2>
            <p className="mb-4">
              Welcome to ProTools360. By accessing or using our website and services, you agree to be bound by these 
              Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, 
              you are prohibited from using or accessing this site.
            </p>
            <p>
              These Terms apply to all visitors, users, and others who access or use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <UserCheck className="w-6 h-6 text-emerald-500" />
              Use License
            </h2>
            <p className="mb-3">
              ProTools360 grants you a personal, non-exclusive, non-transferable, limited license to use our services 
              for lawful purposes only. Under this license, you may:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Access and use our online tools for personal or business purposes</li>
              <li>Download and use content generated through our tools</li>
              <li>Share our website with others</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-3">You May NOT:</h3>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Modify or copy the materials or source code</li>
              <li>Use the materials for any commercial purpose without authorization</li>
              <li>Attempt to reverse engineer any software contained on our website</li>
              <li>Remove any copyright or proprietary notations</li>
              <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
              <li>Use our services to violate any laws or regulations</li>
              <li>Upload malicious content, viruses, or harmful code</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Acceptable Use Policy</h2>
            <p className="mb-3">When using ProTools360, you agree to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Use our services only for lawful purposes</li>
              <li>Not upload or share content that infringes on intellectual property rights</li>
              <li>Not upload illegal, harmful, threatening, abusive, or offensive content</li>
              <li>Not attempt to gain unauthorized access to our systems</li>
              <li>Not use our services to distribute spam or malware</li>
              <li>Respect the privacy and rights of others</li>
              <li>Comply with all applicable local, state, national, and international laws</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">User Content</h2>
            <p className="mb-4">
              When you upload files or content to ProTools360:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>You retain all ownership rights to your content</li>
              <li>You grant us a license to process your content to provide our services</li>
              <li>You are responsible for the content you upload</li>
              <li>You warrant that you have the right to upload and process the content</li>
              <li>We may delete or refuse to process content that violates these terms</li>
            </ul>
            <p className="mt-4 text-sm text-zinc-400">
              Note: Most of our tools process files locally in your browser. We do not store your files on our servers 
              unless explicitly stated for a specific service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-amber-500" />
              Disclaimer
            </h2>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-6">
              <p className="mb-3">
                THE SERVICES ARE PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. 
                ProTools360 DOES NOT WARRANT THAT:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>The services will meet your specific requirements</li>
                <li>The services will be uninterrupted, timely, secure, or error-free</li>
                <li>The results obtained from using the services will be accurate or reliable</li>
                <li>Any errors in the software will be corrected</li>
              </ul>
              <p className="mt-4">
                You use our services at your own risk and discretion.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Limitation of Liability</h2>
            <p className="mb-3">
              To the fullest extent permitted by law, ProTools360 shall not be liable for:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Any indirect, incidental, special, consequential, or punitive damages</li>
              <li>Loss of profits, data, use, goodwill, or other intangible losses</li>
              <li>Damages resulting from unauthorized access to or use of our servers</li>
              <li>Damages resulting from any content obtained from the services</li>
              <li>Damages resulting from errors, mistakes, or inaccuracies of content</li>
            </ul>
            <p className="mt-4">
              Our total liability shall not exceed the amount paid by you, if any, for accessing our services 
              in the 12 months preceding the claim.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Third-Party Links</h2>
            <p>
              Our website may contain links to third-party websites or services that are not owned or controlled by 
              ProTools360. We have no control over and assume no responsibility for the content, privacy policies, 
              or practices of any third-party websites or services. We strongly advise you to read the terms and 
              conditions and privacy policies of any third-party websites or services that you visit.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Intellectual Property</h2>
            <p className="mb-3">
              All content on ProTools360, including but not limited to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Text, graphics, logos, images, and icons</li>
              <li>Software, code, and functionality</li>
              <li>Design, layout, and compilation</li>
              <li>Trademarks and service marks</li>
            </ul>
            <p className="mt-4">
              Are the exclusive property of ProTools360 and are protected by copyright, trademark, and other 
              intellectual property laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Ban className="w-6 h-6 text-red-500" />
              Termination
            </h2>
            <p>
              We may terminate or suspend your access to our services immediately, without prior notice or liability, 
              for any reason, including without limitation if you breach these Terms. Upon termination, your right to 
              use the services will immediately cease.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Governing Law</h2>
            <p>
              These Terms shall be governed and construed in accordance with applicable laws, without regard to 
              its conflict of law provisions. Any disputes arising from these Terms or your use of the services 
              shall be resolved through binding arbitration or in the courts of competent jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Changes to Terms</h2>
            <p>
              We reserve the right to modify or replace these Terms at any time at our sole discretion. We will 
              provide notice of material changes by posting the new Terms on this page and updating the 
              "Last Updated" date. Your continued use of the services after any such changes constitutes your 
              acceptance of the new Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Severability</h2>
            <p>
              If any provision of these Terms is found to be unenforceable or invalid, that provision will be limited 
              or eliminated to the minimum extent necessary so that these Terms will otherwise remain in full force 
              and effect.
            </p>
          </section>

          <section className="bg-white/5 border border-white/10 rounded-2xl p-8 mt-12">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 text-violet-500" />
              Contact Information
            </h2>
            <p className="mb-4">
              If you have any questions about these Terms of Service, please contact us:
            </p>
            <ul className="space-y-2">
              <li><strong>Email:</strong> legal@protools360.com</li>
              <li><strong>Website:</strong> https://protools360.com/contact</li>
            </ul>
          </section>

          <section className="text-center mt-12 pt-8 border-t border-white/10">
            <p className="text-sm text-zinc-500">
              By using ProTools360, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
