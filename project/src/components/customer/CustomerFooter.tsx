// import { Link } from 'react-router-dom';
// import { NAV_LINKS, COMPANY } from '@/constants';
// import { categories } from '@/data';
// import { useSettings } from '@/hooks/use-settings';

// export function CustomerFooter() {
//   const { settings } = useSettings();

//   return (
//     <footer className="bg-foreground text-background mt-20">
//       <div className="container mx-auto px-4 py-12">
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//           <div>
//             <div className="flex items-center gap-2.5 mb-4">
//               {settings?.logo_url ? (
//                 <img 
//                   src={`${baseurl}/${settings.logo_url}`} 
//                   alt={settings.short_name || 'Logo'}
//                   className="w-10 h-10 object-contain"
//                 />
//               ) : (
//                 <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
//                   {settings?.short_name?.charAt(0) || 'MVB'}
//                 </div>
//               )}
//               <div>
//                 <div className="font-bold">{settings?.short_name || 'MV Business Solutions'}</div>
//                 <div className="text-xs opacity-60">Enterprise E-Catalog</div>
//               </div>
//             </div>
//             <p className="text-sm opacity-70 leading-relaxed mb-4">
//               {settings?.description || COMPANY.description}
//             </p>

//             <div className="flex gap-3">
//               {(['linkedin', 'twitter', 'facebook', 'youtube'] as const).map((s) => (
//                 <a
//                   key={s}
//                   href={settings?.[s as keyof typeof settings] as string || COMPANY.social[s]}
//                   className="w-9 h-9 rounded-lg bg-white/10 hover:bg-primary flex items-center justify-center transition-colors"
//                   aria-label={s}
//                 >
//                   <span className="text-xs font-bold uppercase">{s[0]}</span>
//                 </a>
//               ))}
//             </div>
//           </div>

//           <div>
//             <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-90">Quick Links</h3>
//             <ul className="space-y-2.5">
//               {NAV_LINKS.map((link) => (
//                 <li key={link.path}>
//                   <Link to={link.path} className="text-sm opacity-70 hover:opacity-100 hover:text-accent transition-colors">
//                     {link.label}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div>
//             <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-90">Categories</h3>
//             <ul className="space-y-2.5">
//               {categories.slice(0, 6).map((cat) => (
//                 <li key={cat.id}>
//                   <Link to={`/products?category=${cat.slug}`} className="text-sm opacity-70 hover:opacity-100 hover:text-accent transition-colors">
//                     {cat.name}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div>
//             <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-90">Contact Us</h3>
//             <ul className="space-y-3 text-sm opacity-70">
//               <li className="flex items-start gap-2">
//                 <span className="shrink-0 mt-0.5">📍</span>
//                 <span>{settings?.address || COMPANY.address}</span>
//               </li>
//               <li className="flex items-center gap-2">
//                 <span>📞</span>
//                 <a href={`tel:${settings?.phone || COMPANY.phone}`} className="hover:opacity-100 hover:text-accent transition-colors">
//                   {settings?.phone || COMPANY.phone}
//                 </a>
//               </li>
//               <li className="flex items-center gap-2">
//                 <span>✉️</span>
//                 <a href={`mailto:${settings?.email || COMPANY.email}`} className="hover:opacity-100 hover:text-accent transition-colors">
//                   {settings?.email || COMPANY.email}
//                 </a>
//               </li>
//               <li className="flex items-center gap-2">
//                 <span>🕐</span>
//                 <span>{settings?.working_hours || COMPANY.workingHours}</span>
//               </li>
//             </ul>
//           </div>
//         </div>

//         <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
//           <p className="text-xs opacity-60">
//             © {new Date().getFullYear()} {settings?.name || COMPANY.name}. All rights reserved. | GSTIN: {settings?.gstin || COMPANY.gst}
//           </p>
//           <div className="flex gap-4 text-xs opacity-60">
//             <Link to="/about" className="hover:opacity-100">Privacy Policy</Link>
//             <Link to="/about" className="hover:opacity-100">Terms of Service</Link>
//             <Link to="/admin" className="hover:opacity-100">Admin Login</Link>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }



// import { Link } from 'react-router-dom';
// import { NAV_LINKS, COMPANY } from '@/constants';
// import { categories } from '@/data';
// import { useSettings } from '@/hooks/use-settings';
// import logo from '@/asstes/mvblogo.png'; // Import your logo
// import {baseurl} from '../../Baseurl/baseurl'

// export function CustomerFooter() {
//   const { settings } = useSettings();

//   return (
//     <footer className="mt-20">
//       {/* Gradient Top Border */}
//       <div className="h-1.5 bg-gradient-to-r from-pink-500 via-orange-500 via-yellow-400 to-blue-600"></div>
      
//       {/* Main Footer with White Background */}
//       <div className="bg-white border-b border-gray-200">
//         <div className="container mx-auto px-6 md:px-8 lg:px-12 py-12">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {/* Company Info */}
//             <div>
//               <div className="flex flex-col items-start gap-3 mb-4">
//                 {settings?.logo_url ? (
//                   <img 
//                     src={`${baseurl}/{settings.logo_url}`} 
//                     alt={settings.short_name || 'Logo'}
//                     className="w-32 h-32 object-contain"
//                   />
//                 ) : (
//                   <img 
//                     src={logo} 
//                     alt={settings?.short_name || 'Logo'}
//                     className="w-32 h-32 object-contain"
//                   />
//                 )}
//                 <div>
//                   <div className="font-bold text-xl text-gray-800">
//                     {settings?.short_name || ''}
//                   </div>
//                 </div>
//               </div>
//               <p className="text-sm text-gray-600 leading-relaxed mb-4">
//                 {settings?.description || COMPANY.description}
//               </p>

//               <div className="flex gap-3">
//                 {(['linkedin', 'twitter', 'facebook', 'youtube'] as const).map((s) => (
//                   <a
//                     key={s}
//                     href={settings?.[s as keyof typeof settings] as string || COMPANY.social[s]}
//                     className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gradient-to-r hover:from-pink-500 hover:via-orange-500 hover:to-blue-600 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md text-gray-600"
//                     aria-label={s}
//                   >
//                     <span className="text-xs font-bold uppercase">{s[0]}</span>
//                   </a>
//                 ))}
//               </div>
//             </div>

//             {/* Quick Links */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Quick Links
//               </h3>
//               <ul className="space-y-2.5">
//                 {NAV_LINKS.map((link) => (
//                   <li key={link.path}>
//                     <Link 
//                       to={link.path} 
//                       className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 inline-block"
//                     >
//                       {link.label}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Categories */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Categories
//               </h3>
//               <ul className="space-y-2.5">
//                 {categories.slice(0, 6).map((cat) => (
//                   <li key={cat.id}>
//                     <Link 
//                       to={`/products?category=${cat.slug}`} 
//                       className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 inline-block"
//                     >
//                       {cat.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Contact Info */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Contact Us
//               </h3>
//               <ul className="space-y-3 text-sm text-gray-600">
//                 <li className="flex items-start gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span className="shrink-0 mt-0.5">📍</span>
//                   <span>{settings?.address || COMPANY.address}</span>
//                 </li>
//                 <li className="flex items-center gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span>📞</span>
//                   <a href={`tel:${settings?.phone || COMPANY.phone}`} className="hover:text-pink-500 transition-colors duration-200">
//                     {settings?.phone || COMPANY.phone}
//                   </a>
//                 </li>
//                 <li className="flex items-center gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span>✉️</span>
//                   <a href={`mailto:${settings?.email || COMPANY.email}`} className="hover:text-orange-500 transition-colors duration-200">
//                     {settings?.email || COMPANY.email}
//                   </a>
//                 </li>
//                 <li className="flex items-center gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span>🕐</span>
//                   <span>{settings?.working_hours || COMPANY.workingHours}</span>
//                 </li>
//               </ul>
//             </div>
//           </div>

//           {/* Bottom Bar */}
//           <div className="border-t border-gray-200 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
//             <p className="text-xs text-gray-500">
//               © {new Date().getFullYear()} {settings?.name || COMPANY.name}. All rights reserved. | GSTIN: {settings?.gstin || COMPANY.gst}
//             </p>
//             <div className="flex gap-6 text-xs">
//               <Link to="/about" className="text-gray-500 hover:text-pink-500 transition-colors duration-200">
//                 Privacy Policy
//               </Link>
//               <Link to="/about" className="text-gray-500 hover:text-orange-500 transition-colors duration-200">
//                 Terms of Service
//               </Link>
//               <Link to="/admin" className="text-gray-500 hover:text-blue-600 transition-colors duration-200">
//                 Admin Login
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }



// import { Link } from 'react-router-dom';
// import { NAV_LINKS, COMPANY } from '@/constants';
// import { categories } from '@/data';
// import { useSettings } from '@/hooks/use-settings';
// import logo from '@/asstes/mvblogo.png'; // Import your logo
// import {baseurl} from '../../Baseurl/baseurl'

// export function CustomerFooter() {
//   const { settings } = useSettings();

//   return (
//     <footer className="mt-20">
//       {/* Gradient Top Border */}
//       <div className="h-1.5 bg-gradient-to-r from-pink-500 via-orange-500 via-yellow-400 to-blue-600"></div>
      
//       {/* Main Footer with White Background */}
//       <div className="bg-white border-b border-gray-200">
//         <div className="container mx-auto px-6 md:px-8 lg:px-12 py-12">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {/* Company Info */}
//             <div>
//               <div className="flex flex-col items-start gap-3 mb-4">
//                 {settings?.logo_url ? (
//                   <img 
//                     src={`${baseurl}${settings.logo_url}`}  
//                     alt={settings.short_name || 'Logo'}
//                     className="w-32 h-32 object-contain"
//                   />
//                 ) : (
//                   <img 
//                     src={logo} 
//                     alt={settings?.short_name || 'Logo'}
//                     className="w-32 h-32 object-contain"
//                   />
//                 )}
//                 <div>
//                   <div className="font-bold text-xl text-gray-800">
//                     {settings?.short_name || ''}
//                   </div>
//                 </div>
//               </div>
//               <p className="text-sm text-gray-600 leading-relaxed mb-4">
//                 {settings?.description || COMPANY.description}
//               </p>

//               <div className="flex gap-3">
//                 {(['linkedin', 'twitter', 'facebook', 'youtube'] as const).map((s) => (
//                   <a
//                     key={s}
//                     href={settings?.[s as keyof typeof settings] as string || COMPANY.social[s]}
//                     className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gradient-to-r hover:from-pink-500 hover:via-orange-500 hover:to-blue-600 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md text-gray-600"
//                     aria-label={s}
//                   >
//                     <span className="text-xs font-bold uppercase">{s[0]}</span>
//                   </a>
//                 ))}
//               </div>
//             </div>

//             {/* Quick Links */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Quick Links
//               </h3>
//               <ul className="space-y-2.5">
//                 {NAV_LINKS.map((link) => (
//                   <li key={link.path}>
//                     <Link 
//                       to={link.path} 
//                       className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 inline-block"
//                     >
//                       {link.label}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Categories */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Categories
//               </h3>
//               <ul className="space-y-2.5">
//                 {categories.slice(0, 6).map((cat) => (
//                   <li key={cat.id}>
//                     <Link 
//                       to={`/products?category=${cat.slug}`} 
//                       className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 inline-block"
//                     >
//                       {cat.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Contact Info */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Contact Us
//               </h3>
//               <ul className="space-y-3 text-sm text-gray-600">
//                 <li className="flex items-start gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span className="shrink-0 mt-0.5">📍</span>
//                   <span>{settings?.address || COMPANY.address}</span>
//                 </li>
//                 <li className="flex items-center gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span>📞</span>
//                   <a href={`tel:${settings?.phone || COMPANY.phone}`} className="hover:text-pink-500 transition-colors duration-200">
//                     {settings?.phone || COMPANY.phone}
//                   </a>
//                 </li>
//                 <li className="flex items-center gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span>✉️</span>
//                   <a href={`mailto:${settings?.email || COMPANY.email}`} className="hover:text-orange-500 transition-colors duration-200">
//                     {settings?.email || COMPANY.email}
//                   </a>
//                 </li>
//                 <li className="flex items-center gap-2 hover:text-gray-900 transition-colors duration-200">
//                   <span>🕐</span>
//                   <span>{settings?.working_hours || COMPANY.workingHours}</span>
//                 </li>
//               </ul>
//             </div>
//           </div>

//           {/* Bottom Bar */}
//           <div className="border-t border-gray-200 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
//             <p className="text-xs text-gray-500">
//               © {new Date().getFullYear()} {settings?.name || COMPANY.name}. All rights reserved. | GSTIN: {settings?.gstin || COMPANY.gst}
//             </p>
//             <div className="flex gap-6 text-xs">
//               <Link to="/about" className="text-gray-500 hover:text-pink-500 transition-colors duration-200">
//                 Privacy Policy
//               </Link>
//               <Link to="/about" className="text-gray-500 hover:text-orange-500 transition-colors duration-200">
//                 Terms of Service
//               </Link>
//               <Link to="/admin" className="text-gray-500 hover:text-blue-600 transition-colors duration-200">
//                 Admin Login
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }



// import { Link } from 'react-router-dom';
// import { NAV_LINKS, COMPANY } from '@/constants';
// import { categories } from '@/data';
// import { useSettings } from '@/hooks/use-settings';
// import logo from '@/asstes/mvblogo.png';
// import { baseurl } from '../../Baseurl/baseurl';
// import { 
//   FaLinkedin, 
//   FaTwitter, 
//   FaFacebook, 
//   FaYoutube,
//   FaMapMarkerAlt,
//   FaPhone,
//   FaEnvelope,
//   FaClock
// } from 'react-icons/fa';

// export function CustomerFooter() {
//   const { settings } = useSettings();

//   return (
//     <footer className="mt-20">
//       {/* Gradient Top Border */}
//       <div className="h-1.5 bg-gradient-to-r from-pink-500 via-orange-500 via-yellow-400 to-blue-600"></div>
      
//       {/* Main Footer with White Background */}
//       <div className="bg-white border-b border-gray-200">
//         <div className="container mx-auto px-6 md:px-8 lg:px-12 py-12">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {/* Company Info */}
//             <div>
//               <div className="flex flex-col items-start gap-3 mb-4">
//                 {settings?.logo_url ? (
//                   <img 
//                     src={`${baseurl}${settings.logo_url}`}  
//                     alt={settings.short_name || 'Logo'}
//                     className="w-32 h-32 object-contain"
//                   />
//                 ) : (
//                   <img 
//                     src={logo} 
//                     alt={settings?.short_name || 'Logo'}
//                     className="w-32 h-32 object-contain"
//                   />
//                 )}
//                 <div>
//                   <div className="font-bold text-xl text-gray-800">
//                     {settings?.short_name || ''}
//                   </div>
//                 </div>
//               </div>
//               <p className="text-sm text-gray-600 leading-relaxed mb-4">
//                 {settings?.description || COMPANY.description}
//               </p>

//               <div className="flex gap-3">
//                 {[
//                   { icon: FaLinkedin, key: 'linkedin', color: 'hover:text-[#0077b5]' },
//                   { icon: FaTwitter, key: 'twitter', color: 'hover:text-[#1DA1F2]' },
//                   { icon: FaFacebook, key: 'facebook', color: 'hover:text-[#1877F2]' },
//                   { icon: FaYoutube, key: 'youtube', color: 'hover:text-[#FF0000]' }
//                 ].map(({ icon: Icon, key, color }) => (
//                   <a
//                     key={key}
//                     href={settings?.[key as keyof typeof settings] as string || COMPANY.social[key as keyof typeof COMPANY.social]}
//                     className={`w-9 h-9 rounded-lg bg-gray-100 hover:bg-gradient-to-r hover:from-pink-500 hover:via-orange-500 hover:to-blue-600 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md text-gray-600 ${color}`}
//                     aria-label={key}
//                   >
//                     <Icon className="w-4 h-4" />
//                   </a>
//                 ))}
//               </div>
//             </div>

//             {/* Quick Links */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Quick Links
//               </h3>
//               <ul className="space-y-2.5">
//                 {NAV_LINKS.map((link) => (
//                   <li key={link.path}>
//                     <Link 
//                       to={link.path} 
//                       className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 inline-block"
//                     >
//                       {link.label}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Categories */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Categories
//               </h3>
//               <ul className="space-y-2.5">
//                 {categories.slice(0, 6).map((cat) => (
//                   <li key={cat.id}>
//                     <Link 
//                       to={`/products?category=${cat.slug}`} 
//                       className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 inline-block"
//                     >
//                       {cat.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Contact Info */}
//             <div>
//               <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text">
//                 Contact Us
//               </h3>
//               <ul className="space-y-3 text-sm text-gray-600">
//                 <li className="flex items-start gap-3 hover:text-gray-900 transition-colors duration-200">
//                   <FaMapMarkerAlt className="w-4 h-4 shrink-0 mt-0.5 text-pink-500" />
//                   <span>{settings?.address || COMPANY.address}</span>
//                 </li>
//                 <li className="flex items-center gap-3 hover:text-gray-900 transition-colors duration-200">
//                   <FaPhone className="w-4 h-4 shrink-0 text-orange-500" />
//                   <a href={`tel:${settings?.phone || COMPANY.phone}`} className="hover:text-pink-500 transition-colors duration-200">
//                     {settings?.phone || COMPANY.phone}
//                   </a>
//                 </li>
//                 <li className="flex items-center gap-3 hover:text-gray-900 transition-colors duration-200">
//                   <FaEnvelope className="w-4 h-4 shrink-0 text-yellow-500" />
//                   <a href={`mailto:${settings?.email || COMPANY.email}`} className="hover:text-orange-500 transition-colors duration-200">
//                     {settings?.email || COMPANY.email}
//                   </a>
//                 </li>
//                 <li className="flex items-center gap-3 hover:text-gray-900 transition-colors duration-200">
//                   <FaClock className="w-4 h-4 shrink-0 text-blue-500" />
//                   <span>{settings?.working_hours || COMPANY.workingHours}</span>
//                 </li>
//               </ul>
//             </div>
//           </div>

//           {/* Bottom Bar */}
//           <div className="border-t border-gray-200 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
//             <p className="text-xs text-gray-500">
//               © {new Date().getFullYear()} {settings?.name || COMPANY.name}. All rights reserved. | GSTIN: {settings?.gstin || COMPANY.gst}
//             </p>
//             <div className="flex gap-6 text-xs">
//               <Link to="/about" className="text-gray-500 hover:text-pink-500 transition-colors duration-200">
//                 Privacy Policy
//               </Link>
//               <Link to="/about" className="text-gray-500 hover:text-orange-500 transition-colors duration-200">
//                 Terms of Service
//               </Link>
//               <Link to="/admin" className="text-gray-500 hover:text-blue-600 transition-colors duration-200">
//                 Admin Login
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }


import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { NAV_LINKS, COMPANY } from '@/constants';
import { useSettings, telLink } from '@/hooks/use-settings';
import logo from '@/asstes/mvblogo.png';
import { baseurl } from '@/Baseurl/baseurl';
import { FaLinkedin, FaFacebook, FaYoutube, FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock, FaArrowRight } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

interface Category {
  id: number | string;
  category_name: string;
}

const heading = 'font-semibold mb-5 text-sm uppercase tracking-wider text-transparent bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text';
const linkClass = 'text-sm text-gray-600 hover:text-gray-900 group flex items-center gap-2';

export function CustomerFooter() {
  const { settings } = useSettings();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${baseurl}/api/categories/`);
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message);
        setCategories(data.data);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const socials = [
    { label: 'LinkedIn', icon: FaLinkedin, href: settings.linkedin || COMPANY.social.linkedin, color: 'bg-[#0077b5]' },
    { label: 'X (Twitter)', icon: FaXTwitter, href: settings.twitter || COMPANY.social.twitter, color: 'bg-black' },
    { label: 'Facebook', icon: FaFacebook, href: settings.facebook || COMPANY.social.facebook, color: 'bg-[#1877F2]' },
    { label: 'YouTube', icon: FaYoutube, href: settings.youtube || COMPANY.social.youtube, color: 'bg-[#FF0000]' },
  ];

  const contacts = [
    { icon: FaMapMarkerAlt, color: 'bg-pink-500', text: settings.address && `${settings.name}\n${settings.address}` },
    { icon: FaPhone, color: 'bg-blue-500', text: settings.phone, href: telLink(settings.phone) },
    { icon: FaEnvelope, color: 'bg-red-500', text: settings.email, href: `mailto:${settings.email}` },
    { icon: FaClock, color: 'bg-green-500', text: settings.working_hours },
  ];

  return (
    <footer className="mt-20">
      <div className="h-1.5 bg-gradient-to-r from-pink-500 via-orange-500 via-yellow-400 to-blue-600" />
      <div className="bg-gradient-to-r from-pink-50 via-yellow-50 to-blue-50 border-b border-gray-200">
        <div className="container mx-auto px-6 md:px-8 lg:px-12 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <img src={settings.logo_url ? `${baseurl}${settings.logo_url}` : logo}
                alt={settings.short_name || 'Logo'} className="w-32 h-32 object-contain" />
              <div className="font-bold text-2xl bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text text-transparent">
                {settings.short_name || 'MVB Solutions'}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{settings.description || COMPANY.description}</p>
              <div className="flex gap-3 pt-2">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer"
                    className={`w-10 h-10 rounded-full ${s.color} flex items-center justify-center text-white hover:scale-110 transition-transform`}>
                    <s.icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className={heading}>Quick Links</h3>
              <ul className="space-y-3">
                {NAV_LINKS.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className={linkClass}>
                      <FaArrowRight className="w-3 h-3 text-pink-500 opacity-0 group-hover:opacity-100" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={heading}>Categories</h3>
              {loading && <div className="text-sm text-gray-500">Loading categories...</div>}
              {error && <div className="text-sm text-red-500">Failed to load categories</div>}
              <ul className="space-y-3">
                {categories.slice(0, 6).map((cat) => (
                  <li key={cat.id}>
                    <Link to={`/products?category=${cat.category_name.toLowerCase().replace(/\s+/g, '-')}`} className={linkClass}>
                      <FaArrowRight className="w-3 h-3 text-orange-500 opacity-0 group-hover:opacity-100" />
                      {cat.category_name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={heading}>Get In Touch</h3>
              <ul className="space-y-4 text-sm text-gray-600">
                {contacts.filter((c) => c.text).map((c) => (
                  <li key={c.color} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${c.color} flex items-center justify-center shrink-0 text-white`}>
                      <c.icon className="w-3.5 h-3.5" />
                    </div>
                    {c.href ? (
                      <a href={c.href} className="font-medium hover:text-blue-500 break-all">{c.text}</a>
                    ) : (
                      <span className="leading-relaxed whitespace-pre-line">{c.text}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-200 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-500 text-center md:text-left">
              © {new Date().getFullYear()} {settings.name}. All rights reserved.
              {settings.gstin && ` | GSTIN: ${settings.gstin}`}
            </p>
            <div className="flex gap-6 text-xs flex-wrap justify-center">
              <Link to="/privacy" className="text-gray-500 hover:text-pink-500">Privacy Policy</Link>
              <Link to="/terms" className="text-gray-500 hover:text-orange-500">Terms of Service</Link>
              <Link to="/admin" className="text-gray-500 hover:text-blue-600">Admin Login</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}