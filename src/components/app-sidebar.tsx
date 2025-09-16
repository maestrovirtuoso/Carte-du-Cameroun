"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { createPortal } from "react-dom";
import { Upload, X } from 'lucide-react';

import {apiService} from "@/lib/api";


export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [showPopup, setShowPopup] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setSelectedFile(file);
      setSelectedImage(url);
      setShowPopup(false);
    }
  };

   

const analyzeSelected = async () => {
  if (!selectedFile || analyzing) return;
  try {
    setAnalyzing(true);

    // 🔹 Appel réel à ton backend via ApiService
    const response = await apiService.processImage(selectedFile);

    // Sauvegarde résultat dans le localStorage
  try {
   localStorage.setItem("lastProcessResult", JSON.stringify(response));
   } catch {}

    // Déclenche un event global
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("analysis:processed", { detail: response })
      );
    }
  } catch (err) {
    console.error("Analyse échouée", err);
  } finally {
    setAnalyzing(false);
  }
};



  useEffect(() => {
    return () => {
      if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
      }
    };
  }, [selectedImage]);

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="#">
                <div className="flex aspect-square size-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <img src="/favicon.ico" alt="CENADI Icon" className="size-8" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">MINFI</span>
                  <span className="truncate text-xs">CENADI</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <div className="flex flex-col items-center justify-center h-full">
          <button
            type="button"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-800 transition mb-6 flex items-center gap-2"
            onClick={() => setShowPopup(true)}
          >
            <Upload className="w-4 h-4" />
            Insérer une image
          </button>
          {selectedImage && (
            <div className="mt-4 p-2 border-2 border-green-600 rounded-lg bg-green-50">
              <p className="text-sm text-green-800 mb-2 text-center font-medium">Image sélectionnée :</p>
              <img
                src={selectedImage}
                alt="Prévisualisation"
                className="max-w-full h-auto max-h-64 rounded border"
              />
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={analyzeSelected}
                  disabled={!selectedFile || analyzing}
                  className={`px-4 py-2 rounded text-white ${analyzing ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-800'} transition`}
                >
                  {analyzing ? 'Analyse…' : 'Analyser'}
                </button>
              </div>
            </div>
          )}
        </div>
      </SidebarContent>

      {/* Popup améliorée avec mêmes couleurs vertes */}
      {mounted && showPopup && createPortal(
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] backdrop-blur-sm"
          onClick={() => setShowPopup(false)}
        >
          <div
            className="bg-green-200 p-0 rounded-xl shadow-xl flex flex-col items-center border border-green-600 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Barre verte en haut avec bouton fermeture */}
            <div className="w-full bg-green-600 rounded-t-xl p-3 flex justify-between items-center">
              <span className="text-white font-semibold">Insérer une image</span>
              <button
                onClick={() => setShowPopup(false)}
                className="text-white hover:bg-green-700 rounded-full p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenu de la pop-up */}
            <div className="p-6 w-full flex flex-col items-center">
              {/* Zone d'upload stylisée */}
              <label className="w-full border-2 border-dashed border-green-600 rounded-lg p-6 text-center cursor-pointer hover:border-green-800 hover:bg-green-100 transition-colors">
                <div className="flex flex-col items-center gap-3">
                  <Upload className="w-8 h-8 text-green-600" />
                  <span className="text-sm text-green-800 font-medium">
                    Cliquez ou glissez-déposez une image ici
                  </span>
                  <span className="text-xs text-green-600">
                    PNG, JPG
                  </span>
                </div>
                <input
                  key={showPopup.toString()}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {/* Boutons */}
              <div className="flex gap-3 mt-6 w-full justify-end">
                <button
                  type="button"
                  className="px-4 py-2 border border-green-600 text-green-600 rounded hover:bg-green-50 transition-colors"
                  onClick={() => setShowPopup(false)}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className={`px-4 py-2 rounded text-white ${analyzing ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'} transition-colors`}
                  onClick={analyzeSelected}
                  disabled={analyzing}
                >
                  {analyzing ? 'Analyse…' : 'Analyser'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </Sidebar>
  );
}