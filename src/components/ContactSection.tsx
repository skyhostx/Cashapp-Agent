import React, { useState } from 'react';
import { CONTACT_INFO, getTelegramUrl, getWhatsappUrl } from '../data/cryptoGateways';
import { sendFormSubmissionEmailNotification } from '../utils/emailNotification';
import { 
  Send, 
  Phone, 
  Mail, 
  MessageSquare, 
  Clock, 
  CheckCircle2,
  Loader2
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [accountInterest, setAccountInterest] = useState('BTC Enable 10k Cash App Account Only $349');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedChannel, setSubmittedChannel] = useState<'email' | 'telegram' | 'whatsapp' | null>(null);

  const getFormattedMessage = () => {
    const details = [
      name ? `Name: ${name}` : null,
      contactHandle ? `Contact: ${contactHandle}` : null,
      customerEmail ? `Email: ${customerEmail}` : null,
      accountInterest ? `Interested in: ${accountInterest}` : null,
      quantity ? `Quantity: ${quantity}` : null,
      message ? `Details: ${message}` : 'I would like to inquire about purchasing a verified Cash App account.'
    ].filter(Boolean).join('\n');

    return details;
  };

  const notifyAdminEmail = (channel: 'Email Form' | 'Telegram' | 'WhatsApp') => {
    return sendFormSubmissionEmailNotification({
      formName: 'Contact & Quick Inquiry Form',
      customerName: name.trim() || 'Website Visitor',
      contactHandle: contactHandle.trim() || 'Not provided',
      customerEmail: customerEmail.trim() || undefined,
      accountInterest,
      quantity: quantity || '1',
      message: message.trim() || 'I would like to inquire about purchasing a verified Cash App account.',
      selectedChannel: channel,
    });
  };

  const handleSendTelegram = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    void notifyAdminEmail('Telegram');
    const url = getTelegramUrl(getFormattedMessage());
    window.open(url, '_blank');
    setSubmittedChannel('telegram');
  };

  const handleSendWhatsapp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    void notifyAdminEmail('WhatsApp');
    const url = getWhatsappUrl(getFormattedMessage());
    window.open(url, '_blank');
    setSubmittedChannel('whatsapp');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await notifyAdminEmail('Email Form');
    setIsSubmitting(false);
    setSubmittedChannel('email');
    setMessage('');
  };

  return (
    <section id="contact" className="py-16 sm:py-20 bg-[#090d10] border-t border-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <MessageSquare className="w-3.5 h-3.5 text-[#00D632]" />
            Need Help? Contact Us 24/7
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight font-['Outfit',sans-serif]">
            Get in Touch with <span className="text-[#00D632]">CashappAgent</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            Our specialized team is available 24/7/365 to assist with bulk custom orders, custom limit requests, and instant account dispatch inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Official Contact Channels */}
          <div className="lg:col-span-5 space-y-4">
            {/* Telegram Card */}
            <a
              id="contact-channel-telegram"
              href={CONTACT_INFO.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-3xl bg-[#0e161f] border border-sky-600/40 hover:border-sky-400/80 transition-all flex items-start gap-4 group block shadow-lg"
            >
              <div className="w-12 h-12 rounded-2xl bg-sky-950/80 border border-sky-600/50 text-sky-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Send className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                  Primary Telegram Channel &bull; Fastest Response
                </div>
                <div className="text-lg font-black text-white font-['Outfit',sans-serif]">
                  {CONTACT_INFO.telegram}
                </div>
                <p className="text-xs text-slate-400">
                  Instant live chat, payment confirmation, and automated delivery tracking within 60 seconds.
                </p>
              </div>
            </a>

            {/* WhatsApp Card */}
            <a
              id="contact-channel-whatsapp"
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-3xl bg-[#0e161f] border border-emerald-600/40 hover:border-emerald-400/80 transition-all flex items-start gap-4 group block shadow-lg"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-600/50 text-[#00D632] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Phone className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Official WhatsApp Hotline
                </div>
                <div className="text-lg font-black text-white font-['Outfit',sans-serif]">
                  {CONTACT_INFO.whatsapp}
                </div>
                <p className="text-xs text-slate-400">
                  Direct voice &amp; text messaging for VIP orders, replacements, and account verification advice.
                </p>
              </div>
            </a>

            {/* Email Card */}
            <a
              id="contact-channel-email"
              href={CONTACT_INFO.emailUrl}
              className="p-6 rounded-3xl bg-[#0e161f] border border-slate-700/60 hover:border-slate-500 transition-all flex items-start gap-4 group block shadow-lg"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Mail className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Official Email Support
                </div>
                <div className="text-base font-black text-white font-['Outfit',sans-serif] break-all">
                  {CONTACT_INFO.email}
                </div>
                <p className="text-xs text-slate-400">
                  Direct inquiries, formal invoices, enterprise partnerships, and general documentation.
                </p>
              </div>
            </a>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3 text-xs text-slate-400">
              <Clock className="w-4 h-4 text-[#00D632] shrink-0" />
              <span>Available 24 Hours / 7 Days a week with zero downtime.</span>
            </div>
          </div>

          {/* Right Column: Direct Quick Inquiry Form */}
          <div className="lg:col-span-7 bg-[#0d141b] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-white font-['Outfit',sans-serif]">
                Send Quick Inquiry to Our VIP Desk
              </h3>
              <p className="text-xs text-slate-400">
                Submit your inquiry directly via email or open an instant chat on Telegram or WhatsApp with your details pre-filled.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Your Name / Nickname <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#00D632] placeholder:text-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Your Telegram / WhatsApp <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. @username or phone"
                    value={contactHandle}
                    onChange={(e) => setContactHandle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#00D632] placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Your Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. you@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#00D632] placeholder:text-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#00D632]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Interested Account Category
                </label>
                <select
                  value={accountInterest}
                  onChange={(e) => setAccountInterest(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#00D632]"
                >
                  <option>BTC Enable 4k Cash App Account Only $249</option>
                  <option>BTC Enable 10k Cash App Account Only $349</option>
                  <option>BTC Enable 25k Cash App Account Only $499</option>
                  <option>Non BTC Enable 4k Cash App Account Only $189</option>
                  <option>Non BTC Enable 10k Cash App Account Only $229</option>
                  <option>Non BTC Enable 15k Cash App Account Only $259</option>
                  <option>Bulk Custom Orders / Agency Packages</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Your Message or Question
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell us any specific requirements or ask about our payment gateways (BSC, TRX, ETH, SOL, BTC, LTC, DOGE)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#00D632] placeholder:text-slate-600 resize-none"
                />
              </div>

              {/* Primary Direct Form Submit Button */}
              <button
                type="submit"
                id="contact-form-submit-email-btn"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#00A827] via-[#00D632] to-[#00FF44] hover:from-[#00B82B] disabled:opacity-60 text-black font-black text-xs sm:text-sm shadow-xl shadow-[#00D632]/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>Submitting Inquiry...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 text-black" />
                    <span>Submit Inquiry Form</span>
                  </>
                )}
              </button>

              {/* Quick Action Buttons for Telegram & WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
                <button
                  type="button"
                  id="contact-form-send-telegram-btn"
                  onClick={handleSendTelegram}
                  className="w-full py-3 px-4 rounded-xl bg-sky-950/90 hover:bg-sky-900 border border-sky-500/50 text-sky-200 font-extrabold text-xs active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-sky-400" />
                  <span>Send via Telegram</span>
                </button>

                <button
                  type="button"
                  id="contact-form-send-whatsapp-btn"
                  onClick={handleSendWhatsapp}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-200 font-extrabold text-xs active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Phone className="w-4 h-4 fill-emerald-400 text-emerald-400" />
                  <span>Send via WhatsApp</span>
                </button>
              </div>

              {submittedChannel && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs font-bold text-center flex items-center justify-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-[#00D632] shrink-0" />
                  <span>
                    {submittedChannel === 'email'
                      ? 'Your inquiry has been submitted! Our 24/7 support desk has received your full details.'
                      : `Your inquiry was submitted and chat opened on ${submittedChannel === 'whatsapp' ? 'WhatsApp' : 'Telegram'}!`}
                  </span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

