'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sprout, Phone, Mail, Calendar, Sparkles, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/shared/page-header';
import { SEED_TYPES, CONTACT } from '@/lib/constants';
import { useLanguageStore } from '@/store/language-store';
import toast from 'react-hot-toast';

const steps = [
  { key: 'bring', num: '1' },
  { key: 'clean', num: '2' },
  { key: 'press', num: '3' },
  { key: 'filter', num: '4' },
  { key: 'collect', num: '5' },
];

export default function BringYourOwnSeedsPage() {
  const { t, language } = useLanguageStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [seedType, setSeedType] = useState('');
  const [quantityKg, setQuantityKg] = useState('');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !bookingDate || !bookingTime || !seedType || !quantityKg) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          bookingDate,
          bookingTime,
          seedType,
          quantityKg: parseFloat(quantityKg),
          address,
          message,
        }),
      });

      if (response.ok) {
        setIsSuccess(true);
        toast.success(t('booking.form.success'));
        // Reset form
        setFullName('');
        setPhone('');
        setEmail('');
        setBookingDate('');
        setBookingTime('');
        setSeedType('');
        setQuantityKg('');
        setAddress('');
        setMessage('');
      } else {
        toast.error('Failed to submit booking. Please try again.');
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
        title={t('booking.title')}
        subtitle={t('booking.subtitle')}
        breadcrumbs={[{ label: 'Bring Your Own Grains', href: '/bring-your-own-seeds' }]}
      />

      {/* Info Section */}
      <section className="container mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-3xl font-serif text-[#1a3c2a] font-black">
              {language === 'en' ? 'Get 100% Pure Oil Extracted From Your Seeds' : 'ನಿಮ್ಮ ಬೀಜಗಳಿಂದ ತಯಾರಿಸಿದ 100% ಶುದ್ಧ ಎಣ್ಣೆ ಪಡೆಯಿರಿ'}
            </h2>
            <p className="text-gray-600 font-sans leading-relaxed">
              {t('booking.description')}
            </p>
            <div className="space-y-4 font-sans text-sm text-gray-700 pt-2">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{language === 'en' ? '100% Transparency - watched live at the mill' : '100% ಪಾರದರ್ಶಕತೆ - ನಿಮ್ಮ ಕಣ್ಣೆದುರಲ್ಲೇ ಹಿಂಡಿಕೊಡಲಾಗುವುದು'}</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{language === 'en' ? 'Extraction charge: reasonable pricing per kg' : 'ಹಿಂಡುವ ದರ: ಪ್ರತಿ ಕೆ.ಜಿಗೆ ಅತ್ಯಂತ ನ್ಯಾಯಯುತ ದರ'}</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-amber-500 shrink-0" />
                 <span>{language === 'en' ? 'Traditional wooden gana process retains raw aroma' : 'ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ವಿಧಾನದಿಂದ ನೈಸರ್ಗಿಕ ಪರಿಮಳ'}</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 bg-white border border-gray-100 p-8 rounded-3xl shadow-sm space-y-6">
            <div className="flex items-center gap-3 text-[#1a3c2a]">
              <Sprout className="w-6 h-6 text-amber-500" />
              <h3 className="font-serif font-black text-xl">
                {language === 'en' ? 'Accepting Seed Types' : 'ಸ್ವೀಕರಿಸುವ ಬೀಜಗಳು'}
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 font-sans text-sm text-gray-700">
              {SEED_TYPES.map((seed) => (
                <div
                  key={seed.value}
                  className="flex items-center gap-2 bg-[#faf7f0] rounded-xl px-3 py-2 border border-gray-100/50"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>{language === 'en' ? seed.label : seed.labelKn}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="bg-[#102419] py-20 px-4 text-white">
        <div className="container mx-auto max-w-5xl space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-serif text-amber-400 font-bold">
              {language === 'en' ? 'Our 5-Step Extraction Process' : 'ಎಣ್ಣೆ ಹಿಂಡುವ ಹಂತಗಳು'}
            </h2>
            <div className="w-16 h-[2px] bg-amber-400/30 mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 pt-4 text-center">
            {steps.map((step) => (
              <div key={step.key} className="space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#1a3c2a] border border-amber-400/20 text-amber-400 flex items-center justify-center font-serif text-xl font-black mx-auto shadow-lg">
                  {step.num}
                </div>
                <h3 className="text-base font-bold font-serif text-amber-400">
                  {t(`booking.steps.${step.key}.title`)}
                </h3>
                <p className="text-white/60 text-xs font-sans max-w-[150px] mx-auto leading-relaxed">
                  {t(`booking.steps.${step.key}.desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Form Section */}
      <section id="booking" className="container mx-auto max-w-3xl px-4 scroll-mt-24">
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 border border-gray-100/60">
          <div className="text-center mb-8 space-y-2">
            <h2 className="text-2xl font-serif text-[#1a3c2a] font-bold">
              {t('booking.form.title')}
            </h2>
            <p className="text-gray-500 font-sans text-sm">
              {language === 'en'
                ? 'Fill the form below to request a time slot for extraction. Our admin will confirm your booking via Call/SMS.'
                : 'ಎಣ್ಣೆ ಹಿಂಡಲು ನಿಮ್ಮ ಸಮಯ ಕಾಯ್ದಿರಿಸಲು ಕೆಳಗಿನ ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ. ನಮ್ಮ ಅಡ್ಮಿನ್ ಕರೆ/SMS ಮೂಲಕ ಖಚಿತಪಡಿಸುತ್ತಾರೆ.'}
            </p>
          </div>

          {isSuccess ? (
            <div className="text-center space-y-6 py-8">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto text-green-600">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-black text-[#1a3c2a]">
                Booking Request Submitted!
              </h3>
              <p className="text-gray-600 font-sans text-sm max-w-md mx-auto">
                We have received your slot request. Our manager will call you shortly on{' '}
                <strong className="text-gray-800">{phone}</strong> to confirm the exact date and
                timings.
              </p>
              <Button
                onClick={() => setIsSuccess(false)}
                className="bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl"
              >
                Submit Another Request
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-gray-700">
                    {t('booking.form.name')} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-12 rounded-xl border-gray-200"
                    required
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-gray-700">
                    {t('booking.form.phone')} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="h-12 rounded-xl border-gray-200"
                    maxLength={10}
                    required
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">
                    {t('booking.form.email')}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 rounded-xl border-gray-200"
                  />
                </div>

                {/* Seed Type */}
                <div className="space-y-2">
                  <Label htmlFor="seedType" className="text-gray-700">
                    {t('booking.form.seed_type')} <span className="text-red-500">*</span>
                  </Label>
                  <Select onValueChange={(val) => setSeedType(val || '')} value={seedType}>
                    <SelectTrigger className="h-12 rounded-xl border-gray-200 bg-white">
                      <SelectValue placeholder="Choose seed type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white rounded-xl">
                      {SEED_TYPES.map((seed) => (
                        <SelectItem
                          key={seed.value}
                          value={seed.value}
                          className="hover:bg-emerald-50 rounded-lg cursor-pointer"
                        >
                          {language === 'en' ? seed.label : seed.labelKn}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Quantity */}
                <div className="space-y-2">
                  <Label htmlFor="quantityKg" className="text-gray-700">
                    {t('booking.form.quantity')} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="quantityKg"
                    type="number"
                    placeholder="Weight in kg (Min 5kg)"
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(e.target.value)}
                    className="h-12 rounded-xl border-gray-200"
                    min={5}
                    required
                  />
                </div>

                {/* Date */}
                <div className="space-y-2">
                  <Label htmlFor="bookingDate" className="text-gray-700">
                    {t('booking.form.date')} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="bookingDate"
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="h-12 rounded-xl border-gray-200"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                {/* Time */}
                <div className="space-y-2">
                  <Label htmlFor="bookingTime" className="text-gray-700">
                    {t('booking.form.time')} <span className="text-red-500">*</span>
                  </Label>
                  <Select onValueChange={(val) => setBookingTime(val || '')} value={bookingTime}>
                    <SelectTrigger className="h-12 rounded-xl border-gray-200 bg-white">
                      <SelectValue placeholder="Choose time slot" />
                    </SelectTrigger>
                    <SelectContent className="bg-white rounded-xl">
                      <SelectItem value="08:00 AM - 10:00 AM" className="cursor-pointer">08:00 AM - 10:00 AM</SelectItem>
                      <SelectItem value="10:00 AM - 12:00 PM" className="cursor-pointer">10:00 AM - 12:00 PM</SelectItem>
                      <SelectItem value="12:00 PM - 02:00 PM" className="cursor-pointer">12:00 PM - 02:00 PM</SelectItem>
                      <SelectItem value="02:00 PM - 04:00 PM" className="cursor-pointer">02:00 PM - 04:00 PM</SelectItem>
                      <SelectItem value="04:00 PM - 06:00 PM" className="cursor-pointer">04:00 PM - 06:00 PM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Address */}
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address" className="text-gray-700">
                    {t('booking.form.address')}
                  </Label>
                  <Input
                    id="address"
                    placeholder="Enter your village/city name"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="h-12 rounded-xl border-gray-200"
                  />
                </div>

                {/* Message */}
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="message" className="text-gray-700">
                    {t('booking.form.message')}
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Write details or special instructions here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="rounded-xl border-gray-200 min-h-[100px]"
                  />
                </div>
              </div>

              {/* Direct call hint */}
              <div className="flex justify-between items-center bg-[#faf7f0] border border-gray-100 rounded-2xl p-4 text-xs font-sans text-gray-500">
                <span>* Required fields</span>
                <span className="flex items-center gap-1.5 text-[#1a3c2a]">
                  <Phone className="w-3.5 h-3.5 text-amber-500" />
                  Direct Call: {CONTACT.phoneDisplay}
                </span>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white font-bold text-base h-12 rounded-xl shadow-md"
              >
                {isLoading ? (
                  <span className="animate-spin mr-2">⟳</span>
                ) : null}
                {t('booking.form.submit')}
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
