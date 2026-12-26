
import {
  Mail, CircleHelp, MessageSquareWarning, ExternalLink,
} from "lucide-react";

const supportEmail = "rwts2110@gmail.com";

function HelpSupport() {
  const faqs = [
    {
      question: "How do I add inventory?",
      answer: "Open Inventory from the sidebar and use the Add Inventory option.",
    },
    {
      question: "How can I manage departments?",
      answer: "Open Departments to create and manage your organization departments.",
    },
    {
      question: "How can I add team members?",
      answer: "Visit Members & Access to manage workspace members.",
    },
    {
      question: "How do I change my account details?",
      answer: "Open Settings to update your name and workspace name.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Help & Support</h1>
        <p className="mt-1 text-sm text-slate-500">
          We're here to help you use RWTS Inventory.
        </p>
      </div>

      <div className="rounded-2xl bg-blue-600 p-6 text-white">
        <Mail size={28} />
        <h2 className="mt-3 text-xl font-semibold">Need assistance?</h2>
        <p className="mt-2 text-sm text-blue-100">
          Contact our support team for questions, feedback or technical issues.
        </p>
        <a href={`mailto:${supportEmail}?subject=RWTS%20Inventory%20Support`}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-blue-700">
          Contact Support <ExternalLink size={15} />
        </a>
        <p className="mt-3 text-sm text-blue-100">{supportEmail}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <CircleHelp className="text-blue-600" />
          <h2 className="font-semibold text-slate-800">Frequently Asked Questions</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {faqs.map((faq) => (
            <details key={faq.question} className="py-4">
              <summary className="cursor-pointer text-sm font-medium text-slate-700">
                {faq.question}
              </summary>
              <p className="mt-2 text-sm text-slate-500">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <MessageSquareWarning className="text-orange-500" />
        <h2 className="mt-3 font-semibold text-slate-800">Report an Issue</h2>
        <p className="mt-2 text-sm text-slate-500">
          Found a bug or facing a problem? Let us know.
        </p>
        <a href={`mailto:${supportEmail}?subject=RWTS%20Inventory%20Issue%20Report`}
          className="mt-4 inline-block rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Report an Issue
        </a>
      </div>
    </div>
  );
}

export default HelpSupport;
