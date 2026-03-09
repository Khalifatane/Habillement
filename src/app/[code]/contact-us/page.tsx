import { Main } from '@/components/main';

export default function ContactUsPage() {
  return (
    <Main>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-medium text-gray-900">Contact Us</h1>
        <p className="mt-4 text-sm leading-6 text-gray-600">
          Need help with your order or have a question? Reach out and we will
          get back to you within 1-2 business days.
        </p>
        <div className="mt-6 text-sm text-gray-600">
          <p>Email: support@linguere.com</p>
          <p>Phone: +1 (555) 010-2026</p>
        </div>
      </div>
    </Main>
  );
}
