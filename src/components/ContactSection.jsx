import React, { useState } from 'react';
import { useCart } from '../context/useCart';
import { useProducts } from '../context/useProducts';
import { STORE_INFO } from '../data/storeInfo';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageSquare,
  Send,
  Building,
  CheckCircle,
  ExternalLink,
  Award,
  Navigation
} from 'lucide-react';

export const ContactSection = () => {
  const { showNotification } = useCart();
  const { addMessage } = useProducts();
  const [inquiry, setInquiry] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry / Quote Request',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);

  const getTrimmedInquiry = () =>
    Object.fromEntries(Object.entries(inquiry).map(([key, value]) => [key, value.trim()]));

  const validateInquiry = () => {
    const details = getTrimmedInquiry();
    if (!details.name || !details.message) {
      showNotification('Please fill in your name and message', 'error');
      return null;
    }
    return details;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending) return;
    const details = validateInquiry();
    if (!details) return;
    if (!details.phone && !details.email) {
      showNotification('Please add a phone number or email so we can reply to you', 'error');
      return;
    }

    setIsSending(true);
    setSendFailed(false);
    try {
      await addMessage(details);
      // Only confirm once the message has actually been saved.
      setSubmitted(true);
      showNotification('Thank you! Your message has been sent to AMR Computers.', 'success');
    } catch (error) {
      console.error('[AMR Computers] Contact message save failed:', error?.code || error?.message || error);
      setSendFailed(true);
    } finally {
      setIsSending(false);
    }
  };

  const sendOnWhatsApp = () => {
    const details = validateInquiry();
    if (!details) return;
    const text = [
      'Hello AMR Computers! I have an enquiry from your website:',
      '',
      `*Name:* ${details.name}`,
      ...(details.phone ? [`*Phone:* ${details.phone}`] : []),
      ...(details.email ? [`*Email:* ${details.email}`] : []),
      `*Subject:* ${details.subject}`,
      '',
      details.message
    ].join('\n');
    window.open(`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  const whatsappInquiryUrl = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Hello AMR Computers! I want to consult regarding a custom PC build, hardware purchase, or repair service.'
  )}`;

  return (
    <section id="contact" className="py-20 bg-slate-900/60 border-t border-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-3">
            <Building className="w-3.5 h-3.5" />
            <span>Store & Certified Tech Center</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Visit AMR Computers in Nellore or Reach Out
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Epson Certified Channel Partner, custom gaming PC specialists, and chip-level motherboard technicians. Drop by our Nellore showroom or contact us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Store Details & Live Interactive Google Map (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-5 shadow-xl">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/10 text-cyan-400 text-[11px] font-bold border border-cyan-500/30 mb-2">
                  <Award className="w-3.5 h-3.5" />
                  <span>EPSON CERTIFIED CHANNEL PARTNER</span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  AMR Computers Showroom & Service Hub
                </h3>
              </div>

              <div className="space-y-4 text-xs text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block text-sm">Store Address:</strong>
                    <span>{STORE_INFO.address.shop},</span>
                    <span className="block text-slate-400">{STORE_INFO.address.landmark},</span>
                    <span className="text-slate-200 font-semibold">{STORE_INFO.address.city}{STORE_INFO.address.state ? `, ${STORE_INFO.address.state}` : ''}{STORE_INFO.address.pincode ? ` - ${STORE_INFO.address.pincode}` : ''}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <strong className="text-white block text-sm">Contact Persons:</strong>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                        <span className="block text-slate-200 font-semibold">Yeshwanth</span>
                        <a
                          href="tel:+918466902640"
                          className="mt-1 inline-block text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          +91 84669 02640
                        </a>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                        <span className="block text-slate-200 font-semibold">Ramesh</span>
                        <a
                          href="tel:+919700769383"
                          className="mt-1 inline-block text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          +91 97007 69383
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block text-sm">Email Inquiries:</strong>
                    <div className="space-y-0.5">
                      <a href={`mailto:${STORE_INFO.email}`} className="block hover:text-cyan-400 transition-colors">
                        {STORE_INFO.email}
                      </a>
                      <a href={`mailto:${STORE_INFO.supportEmail}`} className="block text-slate-400 hover:text-cyan-400 transition-colors">
                        {STORE_INFO.supportEmail}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block text-sm">Operating Hours:</strong>
                    <span>{STORE_INFO.operatingHours.weekdays}</span>
                    <span className="block text-slate-400">{STORE_INFO.operatingHours.sunday}</span>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Callout */}
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat Instantly on WhatsApp ({STORE_INFO.phoneDisplay})</span>
              </a>
            </div>

            {/* Live Interactive Google Map Card */}
            <div className="rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-200">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span>Live Google Maps Location</span>
                </div>
                <a
                  href={STORE_INFO.maps.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/30 text-[11px] font-bold flex items-center gap-1.5 transition-all"
                >
                  <Navigation className="w-3 h-3" />
                  <span>Get Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Responsive Embedded Google Map */}
              <div className="relative w-full h-56 rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-900">
                <iframe
                  title="AMR Computers Google Maps Location - Nellore"
                  src={STORE_INFO.maps.embedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full grayscale-[25%] contrast-110"
                />
              </div>

              <div className="text-[11px] text-slate-400 flex items-center justify-between px-1">
                <span>📍 Seshasai Towers, GNT Road, Nellore</span>
                <a
                  href={STORE_INFO.maps.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline font-semibold"
                >
                  Open in Google Maps App →
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Inquiry Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-950 border border-slate-800 shadow-xl">
              <h3 className="text-xl font-bold text-white mb-2">Send Us a Direct Message</h3>
              <p className="text-xs text-slate-400 mb-6">
                Tell us about your custom workstation plan, corporate hardware quotation, or specific hardware inquiry. We respond within 2 hours.
              </p>

              {submitted ? (
                <div className="py-12 text-center space-y-3 animate-fade-in">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                    <CheckCircle className="w-7 h-7" />
                  </div>
                  <h4 className="text-lg font-bold text-white">Inquiry Received!</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Thanks for reaching out, {inquiry.name}. An AMR hardware technician will contact you on your email or phone shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setInquiry({ name: '', email: '', phone: '', subject: 'General Inquiry / Quote Request', message: '' });
                    }}
                    className="mt-4 px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-400"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={inquiry.name}
                        onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        maxLength={20}
                        value={inquiry.phone}
                        onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                        placeholder="e.g. +91 97007 68383"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      maxLength={200}
                      value={inquiry.email}
                      onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                      placeholder="john@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Inquiry Category
                    </label>
                    <select
                      value={inquiry.subject}
                      onChange={(e) => setInquiry({ ...inquiry, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="General Inquiry / Quote Request">General Inquiry / Quote Request</option>
                      <option value="Custom Gaming PC Build Quote">Custom Gaming PC Build Quote</option>
                      <option value="Enterprise / Studio Workstations">Enterprise / Studio Workstations</option>
                      <option value="Laptop or Motherboard Chip Repair">Laptop or Motherboard Chip Repair</option>
                      <option value="Annual Maintenance Contract (AMC)">Annual Maintenance Contract (AMC)</option>
                      <option value="Wholesale / Bulk Components">Wholesale / Bulk Components</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Your Message or Specs *
                    </label>
                    <textarea
                      required
                      rows={4}
                      maxLength={2000}
                      value={inquiry.message}
                      onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                      placeholder="Please mention your budget, target games/applications (e.g. 4K Video editing, Cyberpunk, AutoCAD), or hardware symptoms..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {sendFailed && (
                    <div role="alert" className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300">
                      We couldn’t confirm that your message was sent. Your text is still here. Please try again, or use the WhatsApp button below.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSending}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSending ? 'Sending…' : 'Send Message'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={sendOnWhatsApp}
                    className="w-full py-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-400 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Send on WhatsApp instead</span>
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
