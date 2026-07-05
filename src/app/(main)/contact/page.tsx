'use client';

import { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import PageHeader from '@/components/shared/page-header';
import { CONTACT, BUSINESS_HOURS } from '@/lib/constants';
import { useLanguageStore } from '@/store/language-store';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const { t, language } = useLanguageStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });

      if (response.ok) {
        setIsSuccess(true);
        toast.success(t('contact.form.success'));
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      } else {
        toast.error('Failed to send message. Please try again.');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-16 pb-24 bg-[#faf7f0]">
      <PageHeader
        title={t('contact.title')}
        subtitle={t('contact.subtitle')}
        breadcrumbs={[{ label: 'Contact Us', href: '/contact' }]}
      />

      <section className="container mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details Column */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-2xl font-serif text-[#1a3c2a] font-bold">
              {language === 'en' ? 'Get In Touch' : 'ಸಂಪರ್ಕ ವಿವರಗಳು'}
            </h2>
            <p className="text-gray-500 font-sans text-sm leading-relaxed">
              {language === 'en'
                ? 'Have a question about our cold pressed oils, shipping, or booking details? Fill the form or call us directly. We are happy to help.'
                : 'ನಮ್ಮ ಎಣ್ಣೆಗಳು, ಶಿಪ್ಪಿಂಗ್ ಅಥವಾ ಘಾಣಿ ಬುಕಿಂಗ್ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ? ಈ ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ ಅಥವಾ ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.'}
            </p>

            <div className="space-y-4 pt-2 font-sans text-sm text-gray-700">
              {/* Address */}
              <div className="flex items-start gap-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-100/50">
                <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900 mb-0.5">
                    {language === 'en' ? 'Our Location' : 'ನಮ್ಮ ವಿಳಾಸ'}
                  </h4>
                  <p className="text-gray-600">
                    {CONTACT.address.line1}, {CONTACT.address.city}, Dist: {CONTACT.address.district}, {CONTACT.address.state} - {CONTACT.address.pincode}
                  </p>
                </div>
              </div>

              {/* Call */}
              <div className="flex items-start gap-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-100/50">
                <Phone className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900 mb-0.5">
                    {language === 'en' ? 'Call Details' : 'ದೂರವಾಣಿ'}
                  </h4>
                  <a href={`tel:${CONTACT.phone}`} className="text-gray-600 hover:text-amber-500">
                    {CONTACT.phoneDisplay}
                  </a>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-start gap-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-100/50">
                <MessageSquare className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900 mb-0.5">WhatsApp Chat</h4>
                  <a
                    href={`https://wa.me/${CONTACT.whatsapp.replace('+', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 hover:text-amber-500"
                  >
                    Click to Chat Direct
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-100/50">
                <Mail className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900 mb-0.5">Email Support</h4>
                  <a href={`mailto:${CONTACT.email}`} className="text-gray-600 hover:text-amber-500 break-all">
                    {CONTACT.email}
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-100/50">
                <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900 mb-0.5">
                    {t('footer.newsletter.title') ? 'Business Hours' : 'ಕೆಲಸದ ಸಮಯ'}
                  </h4>
                  <p className="text-xs text-gray-600">
                    Mon - Fri: {BUSINESS_HOURS.monday}<br />
                    Sat: {BUSINESS_HOURS.saturday}<br />
                    Sun: {BUSINESS_HOURS.sunday}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7 bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            {isSuccess ? (
              <div className="text-center space-y-6 py-12">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto text-green-600">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-serif font-black text-[#1a3c2a]">
                  Message Sent Successfully!
                </h3>
                <p className="text-gray-600 font-sans text-sm max-w-sm mx-auto">
                  Thank you for contacting us. We have received your query and will reply via email
                  shortly.
                </p>
                <Button
                  onClick={() => setIsSuccess(false)}
                  className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-xl font-serif font-black text-[#1a3c2a] mb-4">
                  Send A Message
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-gray-700">
                      Your Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      placeholder="Enter name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-12 rounded-xl border-gray-200"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-700">
                      Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 rounded-xl border-gray-200"
                      required
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-700">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="10-digit number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="h-12 rounded-xl border-gray-200"
                      maxLength={10}
                    />
                  </div>

                  {/* Subject */}
                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-gray-700">
                      Subject <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="subject"
                      placeholder="Query subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="h-12 rounded-xl border-gray-200"
                      required
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <Label htmlFor="message" className="text-gray-700">
                    Message <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Describe your query in detail..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="rounded-xl border-gray-200 min-h-[140px]"
                    required
                  />
                </div>

                <div className="flex justify-between items-center bg-[#faf7f0] border border-gray-100 rounded-2xl p-4 text-xs font-sans text-gray-500">
                  <span>* Required fields</span>
                  <span>Direct email: {CONTACT.email}</span>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold text-base h-12 rounded-xl shadow-md"
                >
                  {isLoading ? (
                    <span className="animate-spin mr-2">⟳</span>
                  ) : null}
                  {t('contact.form.submit')}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Map Embed Section */}
      <section className="container mx-auto max-w-5xl px-4">
        <div className="rounded-3xl overflow-hidden shadow-xl border border-gray-100 h-[350px] md:h-[450px]">
          <iframe
            src={CONTACT.mapUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Shri Nandi Cold Press Oil Mill Location Map"
          />
        </div>
      </section>
    </div>
  );
}
