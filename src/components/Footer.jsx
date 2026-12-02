import React from 'react';
import { STORE_INFO } from '../data/storeInfo';
import { Cpu, MapPin, Phone, Mail, Clock, MessageSquare, ExternalLink } from 'lucide-react';

const currentYear = new Date().getFullYear();

const quickLinks = [
  { name: 'Products', href: '#products' },
  { name: 'Book Repair', href: '#repair' },
  { name: 'About', href: '#about' },
  { name: 'Contact', href: '#contact' }
];

const contacts = [
  { name: 'Ramesh', display: STORE_INFO.phoneDisplay, call: STORE_INFO.phoneCall },
  { name: 'Yeshwanth', display: STORE_INFO.altPhoneDisplay, call: STORE_INFO.altPhoneCall }
];

export const Footer = () => {
  const { address } = STORE_INFO;
  const whatsappUrl = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent('Hello AMR Computers, I have an enquiry.')}`;

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-md">
                <Cpu className="w-5 h-5 text-[#fff]" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <span className="font-extrabold text-lg tracking-wide text-slate-900">AMR </span>
                <span className="font-bold text-lg text-cyan-700">COMPUTERS</span>
                <p className="text-[11px] text-slate-500 uppercase tracking-wider">{STORE_INFO.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              Genuine computer spare parts, accessories, printers and networking products, with chip-level
              computer and laptop repair in Nellore. Epson Certified Channel Partner.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-[#fff] text-sm font-semibold transition-colors"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer">
            <h4 className="text-slate-900 font-bold text-sm mb-3">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-slate-600 hover:text-blue-700 transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h4 className="text-slate-900 font-bold text-sm mb-3">Contact Us</h4>
            <ul className="space-y-2.5">
              {contacts.map((person) => (
                <li key={person.call} className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="text-slate-900 font-medium">{person.name}: </span>
                    <a href={`tel:${person.call}`} className="text-blue-700 hover:underline">{person.display}</a>
                  </span>
                </li>
              ))}
              <li className="flex items-center gap-2 min-w-0">
                <Mail className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                <a href={`mailto:${STORE_INFO.email}`} className="text-blue-700 hover:underline break-all">{STORE_INFO.email}</a>
              </li>
            </ul>
          </div>

          {/* Visit */}
          <div>
            <h4 className="text-slate-900 font-bold text-sm mb-3">Visit Our Store</h4>
            <ul className="space-y-2.5">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {address.shop},<br />
                  {address.landmark}, {address.city}{address.state ? `, ${address.state}` : ''}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {STORE_INFO.operatingHours.weekdays}<br />
                  {STORE_INFO.operatingHours.sunday}
                </span>
              </li>
              <li>
                <a
                  href={STORE_INFO.maps.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-700 hover:underline font-semibold"
                >
                  Get directions <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {currentYear} AMR Computers, Nellore. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
