
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

// Background images
import slide1 from "../public/images/1.png";
import slide2 from "../public/images/2.jpg";
import slide3 from "../public/images/3.jpg";
import slide4 from "../public/images/4.jpg";

const slides = [
  slide1,
  slide2,
  slide3,
  slide4
];

export default function HeroSlideshow() {

  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  // Reduced motion support
  useEffect(() => {

    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const updateMotion = () => {
      setPaused(media.matches);
    };

    updateMotion();

    media.addEventListener("change", updateMotion);

    return () => {
      media.removeEventListener("change", updateMotion);
    };

  }, []);

  // Automatic slideshow
  useEffect(() => {

    if (paused || slides.length <= 1) return;

    const timer = setTimeout(() => {

      setCurrent(
        prev => (prev + 1) % slides.length
      );

    }, 6000);

    return () => clearTimeout(timer);

  }, [paused, current]);

  // Previous image
  const previousSlide = () => {

    setCurrent(
      prev => (prev - 1 + slides.length) % slides.length
    );

  };

  // Next image
  const nextSlide = () => {

    setCurrent(
      prev => (prev + 1) % slides.length
    );

  };

  return (
    <>

      {/* Slideshow Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute
        inset-0 overflow-hidden bg-black"
      >

        {slides.map((slide, index) => (

          <div
            key={index}
            className={`absolute inset-0
              transition-opacity duration-[2000ms]
              motion-reduce:transition-none
              ${
                current === index
                  ? "opacity-100"
                  : "opacity-0"
              }
            `}
          >

            <Image
              src={slide}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 1152px"
              unoptimized
              className={`object-cover object-center
                transition-transform duration-[7000ms]
                ease-out motion-reduce:transform-none
                motion-reduce:transition-none
                ${
                  current === index && !paused
                    ? "scale-105 md:scale-110"
                    : "scale-100"
                }
              `}
            />

          </div>

        ))}

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/20" />

        {/* Purple and Blue Overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(
                135deg,
                rgba(124, 58, 237, 0.15),
                transparent 50%,
                rgba(37, 99, 235, 0.15)
              )
            `
          }}
        />

        {/* Bottom Gradient */}
        <div
          className="absolute inset-0 bg-gradient-to-t
          from-[#07070D]/90 via-transparent
          to-black/10"
        />

      </div>

      {/* Slideshow Controls */}
      {slides.length > 1 && (

        <div
          className="absolute bottom-4 left-1/2 z-30
          flex -translate-x-1/2 items-center gap-2
          rounded-full border border-purple-500/30
          bg-[#10101C]/90 px-3 py-2
          backdrop-blur-xl sm:bottom-6
          sm:left-auto sm:right-6 sm:translate-x-0
          sm:gap-3 sm:px-4"
        >

          {/* Counter */}
          <span
            className="font-mono text-xs
            text-gray-300"
          >

            {String(current + 1).padStart(2, "0")}

            {" / "}

            {String(slides.length).padStart(2, "0")}

          </span>

          {/* Previous Button */}
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous image"
            className="flex h-10 w-10 items-center
            justify-center rounded-full
            border border-purple-500/30
            text-purple-400 transition
            hover:bg-purple-500/20"
          >

            <ChevronLeft size={18} />

          </button>

          {/* Play and Pause Button */}
          <button
            type="button"
            onClick={() => setPaused(prev => !prev)}
            aria-label={
              paused ? "Play slideshow" : "Pause slideshow"
            }
            className="flex h-10 w-10 items-center
            justify-center rounded-full
            bg-gradient-to-r from-violet-600
            to-blue-600 text-white
            transition hover:opacity-80"
          >

            {paused
              ? <Play size={17} />
              : <Pause size={17} />}

          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next image"
            className="flex h-10 w-10 items-center
            justify-center rounded-full
            border border-blue-500/30
            text-blue-400 transition
            hover:bg-blue-500/20"
          >

            <ChevronRight size={18} />

          </button>

        </div>

      )}

    </>
  );
}
