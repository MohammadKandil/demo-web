/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { Instagram, Facebook, Twitter, MapPin, Phone, Quote, ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // The hero section is pinned for 350% of the viewport height.
      // We wait until the user has scrolled past the pinned section before showing the solid navbar.
      setScrolled(window.scrollY > window.innerHeight * 3.5);
    };
    window.addEventListener('scroll', handleScroll);
    // Call once on mount to set initial state
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    const text = textRef.current;

    if (!container || !video || !text) return;

    let tl: gsap.core.Timeline;

    const initScrollTrigger = () => {
      // Ensure we have a valid duration
      const duration = video.duration || 1;

      tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "+=350%", // Pin for 350vh of scrolling
          pin: true,
          scrub: 0.5, // Smooth scrubbing to give the browser time to decode frames
        }
      });

      // Animate video current time
      // We use an object to tween a value and update the video currentTime onUpdate
      // This is often smoother and more reliable than tweening the property directly
      const videoObj = { currentTime: 0 };
      let lastTime = -1;
      
      tl.to(videoObj, {
        currentTime: duration,
        duration: 1,
        ease: "none",
        onUpdate: () => {
          if (video.readyState >= 2) { // HAVE_CURRENT_DATA or better
            // Throttle updates to roughly 60fps (16ms) to prevent decoder choking
            if (Math.abs(videoObj.currentTime - lastTime) > 0.016) {
              video.currentTime = videoObj.currentTime;
              lastTime = videoObj.currentTime;
            }
          }
        }
      }, 0);

      // Fade in text at 40% of the scroll progress
      // Timeline duration is 1. 40% is 0.4.
      tl.fromTo(text, 
        { opacity: 0, y: 50, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "power2.out" },
        0.4
      );
    };

    // Ensure video metadata is loaded before initializing ScrollTrigger
    if (video.readyState >= 1) { // HAVE_METADATA
      initScrollTrigger();
    } else {
      video.addEventListener('loadedmetadata', initScrollTrigger);
    }

    return () => {
      video.removeEventListener('loadedmetadata', initScrollTrigger);
      if (tl) tl.kill();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="w-full bg-white min-h-screen font-sans text-gray-900 selection:bg-[#d36d54] selection:text-white">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 w-full z-50 px-4 md:px-8 transition-all duration-500 flex justify-between items-center ${scrolled ? 'py-4 bg-white/95 backdrop-blur-sm shadow-sm text-gray-900' : 'py-6 bg-transparent text-white'}`}>
        <a href="#" className="flex flex-col items-start justify-center group">
          <span className="font-nunito text-2xl md:text-3xl font-black tracking-tight leading-none text-[#d36d54]">Chef Leyla</span>
          <span className="font-montserrat text-[0.55rem] md:text-[0.65rem] font-bold uppercase tracking-[0.35em] mt-1 transition-colors duration-300 group-hover:text-[#d36d54]">The Bakery</span>
        </a>

        {/* Center Logo Icon - Only visible when scrolled */}
        <div className={`absolute left-1/2 -translate-x-1/2 transition-all duration-500 ${scrolled ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none'}`}>
          <img 
            src="https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafkreiexu3h3y4i37jc4axd363qolygusejpuqccxtijsh7qjlmkc3pnl4" 
            alt="Chef Leyla Logo" 
            className="w-10 h-10 rounded-full object-cover border-2 border-[#d36d54]"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="hidden md:flex gap-8 text-sm font-medium tracking-widest uppercase">
          <a href="#about" className="hover:text-[#d36d54] transition-colors duration-300">About</a>
          <a href="#menu" className="hover:text-[#d36d54] transition-colors duration-300">Menu</a>
          <a href="#visit" className="hover:text-[#d36d54] transition-colors duration-300">Visit</a>
        </div>
        <button className="md:hidden uppercase text-sm tracking-widest hover:text-[#d36d54] transition-colors duration-300">Menu</button>
      </nav>

      {/* Hero Section */}
      <div ref={containerRef} className="relative h-screen w-full overflow-hidden bg-white">
        <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-black/40 to-transparent z-10 pointer-events-none" />
        <video
          ref={videoRef}
          src="https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafybeidemm63x7o4auky2ixvk75kdprtft4ibi6h74et5wovqovsvgkthe"
          className="absolute top-0 left-0 w-full h-full object-cover scale-x-[1.1] scale-y-[1.02] origin-center"
          playsInline
          muted
          preload="auto"
        />
        
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none mix-blend-difference z-10">
          <div 
            ref={textRef}
            className="w-full px-6 text-center"
            style={{ opacity: 0 }}
          >
            <h1 className="font-serif text-6xl md:text-9xl lg:text-[12rem] text-white tracking-tighter leading-none">
              Sweet<br/>
              <span className="italic font-light text-[#d36d54]">Perfection</span>
            </h1>
          </div>
        </div>
      </div>
      
      {/* Section: Texture Highlights */}
      <section className="py-16 md:py-24 bg-gray-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-16 lg:px-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-8 md:gap-12">
            <div className="max-w-2xl">
              <span className="text-[#d36d54] uppercase tracking-[0.3em] text-xs font-bold mb-6 block">The Anatomy of a Star</span>
              <h2 className="font-serif text-4xl md:text-7xl text-gray-900 leading-tight">
                Sensory <br/>
                <span className="italic text-[#d36d54]">Precision.</span>
              </h2>
            </div>
            <p className="text-gray-500 font-light max-w-sm text-left hidden md:block text-lg leading-relaxed">
              High-end craft is found in the details. We invite you to explore the specific textures that define our signature creations.
            </p>
          </div>

          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden shadow-2xl group">
            {/* Macro Background */}
            <img 
              src="https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafybeiewoqmyxbyhunmhbrs7mxqxuox5ijwi37kcjczzmaikcelxf5lycq" 
              alt="Macro detail of signature tart" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            
            {/* Callouts Overlay */}
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-700" />
          </div>
        </div>
      </section>

      {/* Section: Signature Menu */}
      <section id="menu" className="py-16 md:py-24 bg-white px-6 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <span className="text-[#d36d54] uppercase tracking-[0.3em] text-xs font-bold mb-6 block">The Collection</span>
            <h2 className="font-serif text-4xl md:text-7xl text-gray-900 leading-tight">
              Signature <br/>
              <span className="italic text-[#d36d54]">Creations.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-12">
            {[
              {
                title: "Chocolate Brownies",
                desc: "Rich Belgian chocolate, fudgy center, finished with sea salt flakes.",
                price: "$3.5",
                img: "https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafybeibw334illjalsvt4dx3pnxcmhxz6bqmdf5tjbqslhhub2mdllhdte"
              },
              {
                title: "Rose Eclair",
                desc: "Delicate choux pastry filled with rose water cream and candied petals.",
                price: "$4",
                img: "https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafybeifnalkketszvpsetiefmv5v34s3qdhmxawq7qw5ljeogehb323gym"
              },
              {
                title: "Lazy Cake",
                desc: "Classic biscuit cake with premium dark cocoa and crushed walnuts.",
                price: "$4",
                img: "https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafybeie2d6swpsysdja6jhuyrfjas55ty22lrfqleduvlqmnk2wlxxzx4m"
              }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.8 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[4/5] overflow-hidden rounded-2xl mb-6 relative">
                  <img 
                    src={item.img} 
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold tracking-widest text-gray-900">
                    {item.price}
                  </div>
                </div>
                <h3 className="font-serif text-2xl text-gray-900 mb-2 group-hover:text-[#d36d54] transition-colors">{item.title}</h3>
                <p className="text-gray-500 font-light text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a 
              href="#" 
              className="inline-flex items-center gap-4 text-gray-900 font-bold text-sm uppercase tracking-[0.2em] border-b-2 border-[#d36d54] pb-2 hover:gap-6 transition-all duration-300 group"
            >
              <span>Explore Full Menu</span>
              <ArrowRight size={18} className="text-[#d36d54] group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </section>

      {/* Section: Guest Acclaim */}
      <section className="py-16 md:py-24 bg-gray-50 px-6 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 md:mb-20 gap-12">
            <div className="text-center md:text-left">
              <span className="text-[#8bc4a7] uppercase tracking-[0.3em] text-xs font-bold mb-6 block">Guest Acclaim</span>
              <h2 className="font-serif text-4xl md:text-7xl text-gray-900">Discerning Patrons.</h2>
            </div>
            <a 
              href="https://www.google.com/search?sca_esv=4b9c4fb793c57767&sxsrf=ANbL-n6wkEK0cWmar8NVlEZogkI-oR6FZg:1774396400829&si=AL3DRZEsmMGCryMMFSHJ3StBhOdZ2-6yYkXd_doETEE1OR-qOZeMWQRjO47dkAN_7VkZ5JM9R2_g5csUDZqHum7ppyDftwjcL4Ogvd0UCUTzZT0MSqm6vWev6ZU3bFecQdrOOSXHvGrm6X8JuA82pUcl1YoHm0wf-A%3D%3D&q=Chef+Leyla+Bakery+Reviews&sa=X&ved=2ahUKEwiV5aXZ3bmTAxVFOfsDHWIfNo4Q0bkNegQILhAF&biw=1440&bih=812&dpr=2#lrd=0x151f17004e06cc45:0xd5819e77b52535a2,3,,,,"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 bg-white hover:shadow-lg transition-all duration-300 group"
            >
              <div className="flex flex-col items-end">
                <div className="flex gap-1 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-[0.65rem] uppercase tracking-widest font-bold text-gray-400 group-hover:text-[#d36d54] transition-colors">4.9 Stars on Google Maps</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-[#d36d54]/10 transition-colors">
                <MapPin size={18} className="text-gray-400 group-hover:text-[#d36d54] transition-colors" />
              </div>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              {
                quote: "The best bakery in Beirut. The attention to detail in every tart is simply unmatched. A true hidden gem.",
                author: "Rami K.",
                role: "Local Guide",
                rating: 5
              },
              {
                quote: "Chef Leyla's creations are a work of art. The textures, the flavors, everything is perfectly balanced.",
                author: "Sarah J.",
                role: "Verified Guest",
                rating: 5
              },
              {
                quote: "I've tried many bakeries across Europe, and Chef Leyla stands right up there with the best of them.",
                author: "Thomas M.",
                role: "International Traveler",
                rating: 5
              }
            ].map((review, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.8 }}
                className="relative p-8 rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-500 group"
              >
                <div className="flex justify-between items-start mb-6">
                  <Quote className="text-[#d36d54] opacity-20 group-hover:opacity-100 transition-opacity duration-500" size={32} />
                  <div className="flex gap-0.5">
                    {[...Array(review.rating)].map((_, i) => (
                      <svg key={i} className="w-3 h-3 text-yellow-400 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="font-serif text-xl text-gray-800 leading-relaxed mb-8 italic">
                  "{review.quote}"
                </p>
                <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-widest text-gray-900">{review.author}</h4>
                    <span className="text-xs text-gray-400 font-light">{review.role}</span>
                  </div>
                  <div className="h-px w-8 bg-[#8bc4a7] opacity-50" />
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-12 text-center"
          >
            <motion.a 
              href="https://www.google.com/search?sca_esv=4b9c4fb793c57767&sxsrf=ANbL-n6wkEK0cWmar8NVlEZogkI-oR6FZg:1774396400829&si=AL3DRZEsmMGCryMMFSHJ3StBhOdZ2-6yYkXd_doETEE1OR-qOZeMWQRjO47dkAN_7VkZ5JM9R2_g5csUDZqHum7ppyDftwjcL4Ogvd0UCUTzZT0MSqm6vWev6ZU3bFecQdrOOSXHvGrm6X8JuA82pUcl1YoHm0wf-A%3D%3D&q=Chef+Leyla+Bakery+Reviews&sa=X&ved=2ahUKEwiV5aXZ3bmTAxVFOfsDHWIfNo4Q0bkNegQILhAF&biw=1440&bih=812&dpr=2#lrd=0x151f17004e06cc45:0xd5819e77b52535a2,3,,,,"
              target="_blank"
              rel="noopener noreferrer"
              animate={{ 
                boxShadow: ["0px 10px 20px rgba(211, 109, 84, 0.2)", "0px 15px 30px rgba(211, 109, 84, 0.4)", "0px 10px 20px rgba(211, 109, 84, 0.2)"] 
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="inline-flex items-center gap-3 bg-[#d36d54] text-white px-10 py-5 rounded-full font-bold uppercase tracking-[0.2em] text-sm shadow-xl hover:bg-[#c25c43] hover:shadow-2xl hover:scale-105 transition-all duration-300 relative overflow-hidden group"
            >
              <span className="relative z-10">Leave a Review</span>
              <motion.div 
                className="absolute inset-0 bg-white/20"
                initial={{ x: "-100%" }}
                whileHover={{ x: "100%" }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              />
              <svg className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </motion.a>
            <p className="mt-4 text-xs text-gray-400 uppercase tracking-widest font-light">Join our community of discerning patrons</p>
          </motion.div>
        </div>
      </section>

      {/* Section: Visit Us */}
      <section id="visit" className="py-16 md:py-24 bg-[#fcfcfc] px-6 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-12 md:mb-20"
          >
            <span className="text-[#8bc4a7] uppercase tracking-[0.3em] text-xs font-bold mb-6 block">Visit Us</span>
            <h2 className="font-serif text-4xl md:text-7xl text-gray-900 mb-10 leading-tight">
              Experience the <br/>
              <span className="text-[#d36d54] italic">Craft in Person.</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-12">
            {/* Location & Map Row */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h4 className="text-xs uppercase tracking-widest font-bold text-[#8bc4a7] mb-4">Location</h4>
              <p className="text-gray-600 font-light text-xl leading-relaxed mb-6">
                Chef Leyla Bakery<br />
                George Haddad<br />
                Beirut, Lebanon
              </p>
              <a 
                href="https://www.google.com/maps/place/Chef+Leyla+Bakery/@33.8800733,35.4979027,17z/data=!4m8!3m7!1s0x151f17004e06cc45:0xd5819e77b52535a2!8m2!3d33.8800733!4d35.4979027!9m1!1b1!16s%2Fg%2F11y0p14v1p"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#d36d54] font-bold text-sm uppercase tracking-widest hover:gap-4 transition-all"
              >
                Get Directions <ArrowRight size={16} />
              </a>
            </motion.div>

            <motion.div 
              className="relative h-[220px] rounded-2xl overflow-hidden shadow-xl border-4 border-white group"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3312.446864404099!2d35.4957140152103!3d33.88007329999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151f17004e06cc45%3A0xd5819e77b52535a2!2sChef%20Leyla%20Bakery!5e0!3m2!1sen!2slb!4v1711328382000!5m2!1sen!2slb" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                className="hover:opacity-90 transition-all duration-700"
              />
              <a 
                href="https://www.google.com/maps/place/Chef+Leyla+Bakery/@33.8800733,35.4979027,17z/data=!4m8!3m7!1s0x151f17004e06cc45:0xd5819e77b52535a2!8m2!3d33.8800733!4d35.4979027!9m1!1b1!16s%2Fg%2F11y0p14v1p"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 z-10"
                aria-label="View on Google Maps"
              />
            </motion.div>

            {/* Hours & Contact Row */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <h4 className="text-xs uppercase tracking-widest font-bold text-[#8bc4a7] mb-4">Hours</h4>
              <ul className="text-gray-600 font-light text-lg space-y-2">
                <li>Mon - Sat: 8:30am - 8pm</li>
                <li>Sun: 8:30am - 4pm</li>
              </ul>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <h4 className="text-xs uppercase tracking-widest font-bold text-[#8bc4a7] mb-4">Contact</h4>
              <ul className="text-gray-600 font-light text-lg space-y-2">
                <li>+961 71 251 122</li>
                <li>hello@chefleyla.com</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section: Careers */}
      <section className="py-16 md:py-24 bg-white px-6 md:px-16 lg:px-24 border-t border-gray-50">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-[#d36d54] uppercase tracking-[0.3em] text-xs font-bold mb-8 block">Join the Craft</span>
          <h2 className="font-serif text-4xl md:text-7xl text-gray-900 mb-8 leading-tight">
            Want to <br/>
            <span className="italic text-[#d36d54]">work with us?</span>
          </h2>
          <p className="text-gray-500 font-light max-w-2xl mx-auto text-lg mb-8 leading-relaxed">
            For collaborations or custom requests we are happy to help you.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            <a 
              href="mailto:hello@chefleyla.com"
              className="inline-flex items-center gap-4 text-gray-900 font-bold text-sm uppercase tracking-[0.2em] border-b-2 border-[#d36d54] pb-2 hover:gap-6 transition-all duration-300 group"
            >
              <span>Email us</span>
              <ArrowRight size={18} className="text-[#d36d54] group-hover:translate-x-1 transition-transform" />
            </a>
            <a 
              href="tel:+96171251122"
              className="inline-flex items-center gap-4 text-gray-900 font-bold text-sm uppercase tracking-[0.2em] border-b-2 border-[#8bc4a7] pb-2 hover:gap-6 transition-all duration-300 group"
            >
              <span>Call us</span>
              <Phone size={18} className="text-[#8bc4a7] group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0f172a] text-white py-24 md:py-32 px-6 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-4 mb-2">
              <h2 className="text-5xl font-bold tracking-tight text-white">Chef Leyla</h2>
              <img 
                src="https://harlequin-delicate-swan-47.mypinata.cloud/ipfs/bafkreiexu3h3y4i37jc4axd363qolygusejpuqccxtijsh7qjlmkc3pnl4" 
                alt="Chef Leyla Logo" 
                className="w-12 h-12 rounded-full object-cover border-2 border-[#d36d54]"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="font-montserrat text-sm font-bold uppercase tracking-[0.4em] mb-8 text-[#d36d54]">THE BAKERY</span>
            
            <p className="text-gray-400 font-light max-w-md mb-12 text-lg leading-relaxed">
              Elevating the art of pastry with passion, precision, and the finest ingredients nature has to offer.
            </p>
            
            <div className="flex gap-4">
              <a href="#" className="w-12 h-12 rounded-full border border-gray-700 flex items-center justify-center hover:border-white hover:bg-white hover:text-gray-900 transition-all">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-12 h-12 rounded-full border border-gray-700 flex items-center justify-center hover:border-white hover:bg-white hover:text-gray-900 transition-all">
                <Facebook size={20} />
              </a>
              <a href="#" className="w-12 h-12 rounded-full border border-gray-700 flex items-center justify-center hover:border-white hover:bg-white hover:text-gray-900 transition-all">
                <Twitter size={20} />
              </a>
            </div>
          </div>
          
          <div className="flex flex-col md:items-end md:text-right">
            <div className="max-w-xs w-full">
              <h3 className="uppercase tracking-widest text-sm font-bold mb-8 text-gray-500">VISIT US</h3>
              <ul className="space-y-6 text-gray-300 font-light text-lg">
                <li className="flex items-start gap-4 md:flex-row-reverse">
                  <MapPin size={24} className="mt-1 text-[#d36d54] shrink-0" />
                  <span>George Haddad<br/>Beirut, Lebanon</span>
                </li>
                <li className="flex items-center gap-4 md:flex-row-reverse">
                  <Phone size={24} className="text-[#d36d54] shrink-0" />
                  <span>+961 71 251 122</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500 font-light">
          <p>&copy; {new Date().getFullYear()} Chef Leyla The Bakery. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
