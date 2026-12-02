import React from 'react';

export const PrivacyPolicyContent: React.FC = () => {
  return (
    <div data-testid="privacy-policy-content" className="text-xs text-slate-600 space-y-3 leading-relaxed">
      <div className="border-b border-slate-100 pb-2">
        <div className="font-extrabold text-slate-900 text-sm">MotoCare PH – Privacy Policy</div>
        <div className="text-[11px] text-slate-500 mt-0.5">
          <strong>Effective Date:</strong> November 18, 2026 &nbsp;|&nbsp;{' '}
          <strong>Last Updated:</strong> November 18, 2026
        </div>
      </div>

      {/* 1. Introduction */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">1. Introduction</h4>
        <p>Welcome to MotoCare PH!</p>
        <p>
          MotoCare is a motorcycle maintenance and service tracking application designed for motorcycle owners and riders in the Philippines.
        </p>
        <p>
          Our application helps riders manage motorcycle information, track maintenance schedules, record service history, monitor mileage, manage motorcycle-related expenses, and receive maintenance reminders.
        </p>
        <p>
          We respect your privacy and are committed to protecting your personal information in accordance with the Philippine Data Privacy Act of 2012 (Republic Act No. 10173), its Implementing Rules and Regulations, and other applicable laws.
        </p>
        <p>
          This Privacy Policy explains what personal information we collect, how we use it, where it is stored, who may access it, and what rights you have.
        </p>
      </section>

      {/* 2. Personal Information We Collect */}
      <section className="space-y-2">
        <h4 className="font-extrabold text-slate-900">2. Personal Information We Collect</h4>
        <p>Depending on how you use MotoCare, we may collect the following information:</p>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">A. Account and Authentication Information</div>
          <p>When you create an account or sign in, we may collect:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Full name or display name.</li>
            <li>Email address.</li>
            <li>Firebase user account identifier.</li>
            <li>Google profile picture URL, when using Google Sign-In.</li>
            <li>Account creation and update timestamps.</li>
            <li>Last login timestamp.</li>
            <li>Account authentication and subscription information.</li>
          </ul>
          <p>MotoCare supports email/password registration and Google Sign-In.</p>
          <p>
            Authentication is handled through Google Firebase Authentication. MotoCare does not store your Google account password.
          </p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">B. Motorcycle Information</div>
          <p>To provide motorcycle management and maintenance services, we may collect:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Motorcycle brand and model.</li>
            <li>Motorcycle year and engine displacement.</li>
            <li>Motorcycle nickname.</li>
            <li>License plate number.</li>
            <li>Current odometer reading.</li>
            <li>Motorcycle technical specifications.</li>
            <li>Registration expiry date.</li>
            <li>Motorcycle acquisition date.</li>
            <li>Motorcycle photos, if provided.</li>
          </ul>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">C. Maintenance and Service Records</div>
          <p>We may collect information you enter into MotoCare, including:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Maintenance categories and reminders.</li>
            <li>Oil and gear oil replacement schedules.</li>
            <li>Tire maintenance information.</li>
            <li>Service dates and odometer readings.</li>
            <li>Service shop names.</li>
            <li>Mechanic names.</li>
            <li>Receipt numbers.</li>
            <li>Parts and labor costs.</li>
            <li>Service expenses and notes.</li>
          </ul>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">D. Fuel Logs and Motorcycle Expenses</div>
          <p>For users who access expense tracking features, MotoCare may collect:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Fuel purchase dates.</li>
            <li>Fuel amounts and liters.</li>
            <li>Odometer readings.</li>
            <li>Full-tank indicators.</li>
            <li>Fuel and maintenance expenses.</li>
            <li>Registration and insurance expenses.</li>
            <li>Parking and toll expenses.</li>
            <li>Other motorcycle-related expenses and notes.</li>
          </ul>
          <p>
            This information helps users monitor motorcycle operating costs and maintain expense records.
          </p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">E. Payment and Subscription Information</div>
          <p>MotoCare offers optional premium subscription features.</p>
          <p>When you submit a payment reference for MotoCare Pro, we may collect:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Your Firebase account identifier.</li>
            <li>Your name and email address.</li>
            <li>Payment method, including GCash or GoTyme where supported.</li>
            <li>Payment reference number.</li>
            <li>A SHA-256 hash of the normalized reference number for duplicate prevention and transaction verification.</li>
            <li>Payment amount.</li>
            <li>Payment submission date and time.</li>
            <li>Payment verification status.</li>
            <li>Associated motorcycle model and license plate, where included in the submission.</li>
            <li>Administrative review information and notes.</li>
          </ul>
          <p>Payments are manually verified by authorized MotoCare administrators.</p>
          <p>MotoCare does not collect your GCash MPIN, password, or one-time password (OTP).</p>
          <p>
            MotoCare does not upload or store payment screenshots through the payment submission process described in this policy.
          </p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">F. Feedback and Support Information</div>
          <p>When you submit feedback or report an issue, we may collect:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Your account identifier.</li>
            <li>Your email address.</li>
            <li>Feedback category.</li>
            <li>Message or description.</li>
            <li>Submission date and time.</li>
          </ul>
          <p>
            We use this information to understand user concerns, improve the application, and respond to support requests.
          </p>
        </div>
      </section>

      {/* 3. GPS and Device Permissions */}
      <section className="space-y-2">
        <h4 className="font-extrabold text-slate-900">3. GPS and Device Permissions</h4>
        <p>Certain MotoCare features require access to device permissions.</p>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">A. GPS Auto-Odometer</div>
          <p>MotoCare Pro includes a GPS-based ride tracking feature.</p>
          <p>
            When you activate Live GPS Ride Tracking and grant location permission, MotoCare uses your device&apos;s geolocation services to calculate the distance traveled.
          </p>
          <p>During an active ride:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Your device provides GPS coordinates to the browser.</li>
            <li>Coordinates are processed temporarily in your device&apos;s memory.</li>
            <li>The application calculates distance traveled using these coordinates.</li>
            <li>Raw GPS coordinates and route history are not uploaded to MotoCare servers or saved in your MotoCare account.</li>
            <li>Only the final confirmed kilometer adjustment is added to your motorcycle&apos;s odometer.</li>
          </ul>
          <p>
            GPS tracking remains active while an active ride session is running, including when the tracker is minimized to the dashboard indicator.
          </p>
          <p>
            Tracking stops when you finish or cancel the ride, or when the browser session is terminated.
          </p>
          <p>You may manage location permissions through your device or browser settings.</p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">B. Browser Notifications and Vibration</div>
          <p>
            MotoCare may request permission to display browser notifications for maintenance-related reminders.
          </p>
          <p>
            Supported devices may also use vibration functionality to provide notifications or feedback.
          </p>
          <p>You can manage notification permissions through your browser or device settings.</p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">C. Camera Permission</div>
          <p>
            The payment interface contains a QR scanning feature that may request access to your device camera.
          </p>
          <p>
            If enabled and permitted, camera access is used to display a local camera preview for QR scanning.
          </p>
          <p>
            MotoCare does not intentionally upload or store camera video frames through this feature.
          </p>
          <p>You may deny camera permission through your browser or device settings.</p>
        </div>
      </section>

      {/* 4. How We Use Your Information */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">4. How We Use Your Information</h4>
        <p>We process personal information for the following purposes:</p>
        <ul className="list-disc pl-5 space-y-0.5">
          <li>Creating and managing user accounts.</li>
          <li>Authenticating users.</li>
          <li>Synchronizing motorcycle information across devices.</li>
          <li>Providing maintenance reminders.</li>
          <li>Managing motorcycle service history.</li>
          <li>Calculating mileage through GPS functionality.</li>
          <li>Recording fuel and motorcycle expenses.</li>
          <li>Processing and verifying subscription payments.</li>
          <li>Managing Free and Pro subscription access.</li>
          <li>Responding to feedback and support requests.</li>
          <li>Maintaining application security.</li>
          <li>Detecting fraudulent transactions and unauthorized access.</li>
          <li>Improving application functionality and reliability.</li>
        </ul>
        <p>
          We process personal information only for purposes that are disclosed in this Privacy Policy or otherwise permitted by applicable law.
        </p>
      </section>

      {/* 5. Data Storage and Third-Party Service Providers */}
      <section className="space-y-2">
        <h4 className="font-extrabold text-slate-900">5. Data Storage and Third-Party Service Providers</h4>
        <p>MotoCare uses third-party service providers to operate its application.</p>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">A. Google Firebase</div>
          <p>MotoCare uses Google Firebase services for:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>User authentication.</li>
            <li>Cloud database storage.</li>
            <li>Account synchronization.</li>
            <li>Application infrastructure.</li>
          </ul>
          <p>User information and application records are stored in Google Cloud Firestore.</p>
          <p>The configured Firestore database region is asia-southeast1 (Singapore).</p>
          <p>
            Google may process personal information in accordance with its applicable privacy policies and contractual arrangements.
          </p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">B. Google Services and Google Fonts</div>
          <p>Google services support authentication and application functionality.</p>
          <p>
            MotoCare also uses Google Fonts to display application typography. When your browser retrieves fonts from Google&apos;s servers, technical connection information such as your IP address and browser information may be processed by Google.
          </p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">C. Vercel</div>
          <p>MotoCare uses Vercel for web application hosting and delivery.</p>
          <p>Hosting infrastructure may process technical information such as:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>IP addresses.</li>
            <li>Browser and device information.</li>
            <li>Requested page addresses.</li>
            <li>Access timestamps.</li>
            <li>Referring website information.</li>
          </ul>
          <p>
            This information may be processed for website delivery, security, troubleshooting, and operational purposes.
          </p>
        </div>

        <div className="space-y-1">
          <div className="font-bold text-slate-800">D. Device and Browser Storage</div>
          <p>
            MotoCare uses local browser storage and IndexedDB to support offline functionality and improve application performance.
          </p>
          <p>Depending on your usage, locally stored information may include:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Motorcycle profiles.</li>
            <li>Maintenance reminders.</li>
            <li>Service records.</li>
            <li>Expense information.</li>
            <li>Subscription status.</li>
            <li>Offline synchronization queues.</li>
            <li>Migration and backup information.</li>
            <li>Remembered email addresses, if the Remember Me option is enabled.</li>
            <li>Application preferences.</li>
          </ul>
          <p>
            MotoCare also uses browser caching and service worker technology to store application resources for faster loading and offline access.
          </p>
          <p>
            Users accessing MotoCare through shared devices should sign out and take appropriate precautions to protect locally stored information.
          </p>
        </div>
      </section>

      {/* 6. Data Sharing and Administrative Access */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">6. Data Sharing and Administrative Access</h4>
        <p>MotoCare does not sell personal information to advertisers or unrelated third parties.</p>
        <p>Personal information may be accessed or processed by:</p>
        <ul className="list-disc pl-5 space-y-0.5">
          <li>Google Firebase and other infrastructure providers supporting MotoCare.</li>
          <li>Authorized MotoCare administrators.</li>
          <li>Service providers when necessary to operate the application.</li>
          <li>Government authorities when disclosure is required by applicable law.</li>
        </ul>
        <p>
          Authorized MotoCare administrators may access user profiles, motorcycle records, subscription information, payment submissions, and feedback for purposes including:
        </p>
        <ul className="list-disc pl-5 space-y-0.5">
          <li>Verifying Pro subscription payments.</li>
          <li>Approving or revoking subscriptions.</li>
          <li>Managing user accounts.</li>
          <li>Investigating payment issues.</li>
          <li>Providing customer support.</li>
          <li>Maintaining application records and security.</li>
        </ul>
        <p>Access to personal information is intended to be limited to legitimate operational purposes.</p>
      </section>

      {/* 7. Analytics and Advertising */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">7. Analytics and Advertising</h4>
        <p>
          MotoCare&apos;s audited application source code does not initialize Google Analytics, Firebase Analytics, Meta Pixel, or other advertising tracking services.
        </p>
        <p>We do not sell personal information for advertising purposes.</p>
        <p>
          Hosting providers may independently process technical connection information as described in this Privacy Policy.
        </p>
      </section>

      {/* 8. Data Security */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">8. Data Security</h4>
        <p>
          MotoCare implements reasonable organizational and technical safeguards designed to protect personal information against:
        </p>
        <ul className="list-disc pl-5 space-y-0.5">
          <li>Unauthorized access.</li>
          <li>Unauthorized disclosure.</li>
          <li>Accidental loss.</li>
          <li>Alteration or destruction.</li>
          <li>Fraudulent activities.</li>
          <li>Unauthorized processing.</li>
        </ul>
        <p>
          These safeguards include authentication controls, Firestore security rules, and access restrictions.
        </p>
        <p>
          However, no electronic storage or internet-based application can guarantee absolute security.
        </p>
      </section>

      {/* 9. Data Retention */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">9. Data Retention</h4>
        <p>
          MotoCare retains personal information only for as long as reasonably necessary for the purposes for which it was collected, subject to applicable legal requirements.
        </p>
        <p>Retention may depend on:</p>
        <ul className="list-disc pl-5 space-y-0.5">
          <li>Account activity.</li>
          <li>Motorcycle maintenance and service records.</li>
          <li>Subscription transactions.</li>
          <li>Financial and administrative requirements.</li>
          <li>Security and fraud prevention.</li>
          <li>Dispute resolution.</li>
          <li>Applicable legal obligations.</li>
        </ul>
        <p>
          Certain payment verification and administrative records may be retained after account deletion where retention is legally justified or necessary for legitimate purposes.
        </p>
        <p>
          We will take reasonable steps to delete, anonymize, or securely dispose of information when it is no longer necessary.
        </p>
      </section>

      {/* 10. Account Deletion */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">10. Account Deletion</h4>
        <p>You may request or perform permanent deletion of your MotoCare account at any time.</p>

        <h5 className="font-bold text-slate-800 pt-1">A. Data Deleted Upon Account Deletion</h5>
        <p>
          When you permanently delete your MotoCare account, the application removes your active account and associated personal records, including:
        </p>
        <ul className="list-disc pl-5 space-y-0.5">
          <li>Your Firebase Authentication account and `/users` profile document.</li>
          <li>Registered motorcycles (`/motorcycles`), maintenance reminders (`/reminders`), and service history records (`/serviceRecords`).</li>
          <li>Logged fuel efficiency and monthly expense records (`/expenses`).</li>
          <li>Submitted bug reports, feature requests, and quick feedback messages (`/feedback`).</li>
          <li>Any unreviewed pending payment submissions (`pending_approval`) and their reserved payment reference locks.</li>
          <li>Local browser caches, cloud version registries, notification history, pre-ride state, custom presets, and offline mutation queues on the active device.</li>
        </ul>

        <h5 className="font-bold text-slate-800 pt-1">B. Data Retained for Financial, Security, and Legal Compliance</h5>
        <p>
          Certain reviewed payment verification records (`active_pro` and `rejected` payment submissions) and SHA-256 payment reference hashes (`/paymentReferences`) may be retained where required by law or for legitimate financial accounting, anti-fraud duplicate prevention, security, and dispute-resolution purposes.
        </p>
        <p>To request account deletion assistance or information about records retained after deletion, contact:</p>
        <p className="font-extrabold text-slate-900">mustetm7@gmail.com</p>
        <p>
          We will review your request and take appropriate action in accordance with applicable privacy laws.
        </p>
      </section>

      {/* 11. Your Rights Under the Philippine Data Privacy Act */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">11. Your Rights Under the Philippine Data Privacy Act</h4>
        <p>
          Under Republic Act No. 10173, you have rights concerning your personal information, subject to applicable legal conditions. These include the right to be informed, right to access, right to correction, right to object, right to erasure or blocking, right to data portability, right to damages, and right to file a complaint with the National Privacy Commission.
        </p>
      </section>

      {/* 12. Children's Privacy */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">12. Children&apos;s Privacy</h4>
        <p>
          MotoCare is intended for individuals who are legally able to create and manage their own accounts.
        </p>
        <p>
          We do not knowingly collect personal information from children in violation of applicable privacy laws.
        </p>
        <p>
          If we become aware of improper collection of a child&apos;s personal information, we will take appropriate steps to address the situation.
        </p>
      </section>

      {/* 13. Changes to This Privacy Policy */}
      <section className="space-y-1.5">
        <h4 className="font-extrabold text-slate-900">13. Changes to This Privacy Policy</h4>
        <p>
          We may update this Privacy Policy to reflect changes in MotoCare&apos;s features, technology, data processing practices, or applicable laws. Updated versions will be published with a revised Last Updated date.
        </p>
      </section>

      {/* 14. Contact Information */}
      <section className="space-y-1.5 border-t border-slate-100 pt-2">
        <h4 className="font-extrabold text-slate-900">14. Contact Information</h4>
        <p>
          For questions, concerns, privacy requests, or complaints regarding your personal information, contact:
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-0.5 text-[11px]">
          <div>
            <strong>Application:</strong> MotoCare PH
          </div>
          <div>
            <strong>Privacy and Support Email:</strong> mustetm7@gmail.com
          </div>
          <div>
            <strong>Website:</strong> https://moto-care-web-app.vercel.app/
          </div>
          <div>
            <strong>National Privacy Commission:</strong> https://privacy.gov.ph/
          </div>
        </div>
        <p className="font-extrabold text-[#FF6B00] pt-1">
          MotoCare PH – Ride Safe. Maintain Smart.
        </p>
      </section>
    </div>
  );
};
