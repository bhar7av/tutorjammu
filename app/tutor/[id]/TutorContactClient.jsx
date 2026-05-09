"use client";

import { useState } from "react";
import DemoRequestModal from "@/components/DemoRequestModal";

export default function TutorContactClient({ tutor }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsModalOpen(true)}
        className="px-6 py-3 bg-primary text-white font-bold rounded-full hover:bg-primary-dark transition-all duration-300 shadow-lg shadow-primary/30 hover:-translate-y-1"
      >
        Request Demo
      </button>

      {isModalOpen && (
        <DemoRequestModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          tutor={tutor}
        />
      )}
    </>
  );
}
