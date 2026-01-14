import React from 'react';
import { Helmet } from 'react-helmet';
import { Shield, Lock, Eye, Database, Globe, Mail } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-[#050506] text-[#e2e2e4]">
      <Helmet>
        <title>Privacy Policy - ProTools360</title>
        <meta name="description" content="ProTools360 Privacy Policy - Learn how we protect your data and privacy when using our online tools." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://protools360.com/privacy-policy" />
      </Helmet>

      <div className="max-w-4xl mx-auto px-4 py-16 md:py-24">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-12 h-12 text-blue-500" />
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Privacy Policy</h1>
          </div>
          <p className="text-zinc-400 text-sm">Last Updated: January 11, 2026</p>
        </div>

        <div className="space-y-8 text-zinc-300 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Eye className="w-6 h-6 text-blue-500" />
              Introduction
            </h2>
            <p className="mb-4">
              At ProTools360, we are committed to protecting your privacy and ensuring the security of your personal information. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our 
              website and use our online tools.
            </p>
            <p>
              By using ProTools360, you agree to the collection and use of information in accordance with this policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Database className="w-6 h-6 text-emerald-500" />
              Information We Collect
            </h2>
            
            <h3 className="text-xl font-semibold text-white mt-6 mb-3">1. Information You Provide</h3>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Contact information when you reach out to us</li>
              <li>Feedback and survey responses</li>
              <li>Files you upload for processing (temporarily, processed locally when possible)</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-3">2. Automatically Collected Information</h3>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>IP address and browser type</li>
              <li>Device information and operating system</li>
              <li>Pages visited and time spent on our website</li>
              <li>Referral sources and clickstream data</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Lock className="w-6 h-6 text-amber-500" />
              How We Use Your Information
            </h2>
            <p className="mb-3">We use the collected information for the following purposes:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>To provide and maintain our services</li>
              <li>To improve and optimize our website and tools</li>
              <li>To analyze usage patterns and trends</li>
              <li>To respond to your inquiries and support requests</li>
              <li>To send administrative information and updates</li>
              <li>To detect and prevent technical issues or fraudulent activity</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Data Security</h2>
            <p className="mb-3">
              We implement industry-standard security measures to protect your personal information:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>HTTPS encryption for all data transmission</li>
              <li>Secure servers and databases</li>
              <li>Regular security audits and updates</li>
              <li>Access controls and authentication measures</li>
              <li>Most file processing happens in your browser (client-side) when possible</li>
            </ul>
            <p className="mt-4 text-sm text-zinc-400">
              Note: While we strive to protect your information, no method of transmission over the internet 
              or electronic storage is 100% secure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Cookies and Tracking</h2>
            <p className="mb-3">
              We use cookies and similar tracking technologies to enhance your experience:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Essential Cookies:</strong> Required for the website to function properly</li>
              <li><strong>Analytics Cookies:</strong> Help us understand how visitors use our site</li>
              <li><strong>Preference Cookies:</strong> Remember your settings and preferences</li>
            </ul>
            <p className="mt-4">
              You can control cookies through your browser settings, but disabling certain cookies may affect functionality.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Third-Party Services</h2>
            <p className="mb-3">
              We may use third-party services that collect information:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Google Analytics:</strong> For website analytics and reporting</li>
              <li><strong>Google AdSense:</strong> For displaying relevant advertisements</li>
              <li><strong>Cloud Storage:</strong> For temporary file processing when necessary</li>
            </ul>
            <p className="mt-4">
              These third parties have their own privacy policies and we recommend reviewing them.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Your Rights</h2>
            <p className="mb-3">You have the following rights regarding your personal data:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Correction:</strong> Request correction of inaccurate data</li>
              <li><strong>Deletion:</strong> Request deletion of your personal data</li>
              <li><strong>Objection:</strong> Object to processing of your data</li>
              <li><strong>Data Portability:</strong> Request transfer of your data</li>
              <li><strong>Withdraw Consent:</strong> Withdraw consent at any time</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Children's Privacy</h2>
            <p>
              Our services are not intended for children under 13 years of age. We do not knowingly collect 
              personal information from children under 13. If you are a parent or guardian and believe your 
              child has provided us with personal information, please contact us.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting 
              the new Privacy Policy on this page and updating the "Last Updated" date. We encourage you to review 
              this Privacy Policy periodically for any changes.
            </p>
          </section>

          <section className="bg-white/5 border border-white/10 rounded-2xl p-8 mt-12">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Mail className="w-6 h-6 text-violet-500" />
              Contact Us
            </h2>
            <p className="mb-4">
              If you have any questions about this Privacy Policy or our data practices, please contact us:
            </p>
            <ul className="space-y-2">
              <li><strong>Email:</strong> privacy@protools360.com</li>
              <li><strong>Website:</strong> https://protools360.com/contact</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
