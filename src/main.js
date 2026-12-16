// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants
// placer dans main.js

// Remplace la couleur de tous les matériaux d'un modèle glTF (silhouette monochrome)
// S'appliquée une seule fois, au chargement du modèle.
// `color` : couleur de l'aplat ;
// `flat` : aplat sans ombrage ; `fog` : le brouillard affecte (true) ou non (false) le modèle.
AFRAME.registerComponent("tint", {
  schema: {
    color: { type: "color", default: "#6B0F3C" },
    flat: { type: "boolean", default: false },
    fog: { type: "boolean", default: true },
  },
  init() {
    this.el.addEventListener("model-loaded", () => {
      const { color, flat, fog } = this.data;
      this.el.object3D.traverse((obj) => {
        if (!obj.isMesh) return;
        if (flat) {
          obj.material = new THREE.MeshBasicMaterial({ color, fog });
          return;
        }
        const materials = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        materials.forEach((material) => {
          material.color.set(color);
          material.fog = fog;
        });
      });
    });
  },
});
window.addEventListener("DOMContentLoaded", () => {
  const ecran = document.getElementById("ecran-entree");
  const bouton = document.getElementById("btn-entrer");

  bouton.addEventListener("click", () => {
    // 1. Masquer l'écran d'accueil
    ecran.style.opacity = "0";
    setTimeout(() => ecran.remove(), 1000);

    // 2. Réveiller le contexte audio et lancer les sons en autoplay
    const scene = document.querySelector("a-scene");
    if (
      scene.audioListener &&
      scene.audioListener.context.state === "suspended"
    ) {
      scene.audioListener.context.resume();
    }

    document.querySelectorAll("[sound]").forEach((el) => {
      const comp = el.components.sound;
      if (comp && comp.data.autoplay && !comp.isPlaying) {
        comp.playSound();
      }
    });
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const target = document.querySelector("#target");
  const fallingObjects = document.querySelectorAll(".falling-object");
  const lampLights = document.querySelectorAll(".lamp-light");
  const radioPlayer = document.querySelector("#radio-player");
  const childrenPlayer = document.querySelector("#children-player");
  const pinknoisePlayer = document.querySelector("#tobbogan-object");
  const sol = document.querySelector("#sol");
  let startFallDone = false;
  let completedFalls = 0;
  let startPositionDone = false;

  target.addEventListener("click", () => {
    console.log("réticule sur le jouet");
    radioPlayer.components.sound.stopSound();
    const thankyouSound = target.components.sound__thankyou;
    if (thankyouSound) {
      if (thankyouSound.isPlaying) {
        thankyouSound.stopSound();
      }
      thankyouSound.playSound();
    }
    if (startFallDone) return;

    startFallDone = true;
    setTimeout(() => {
      fallingObjects.forEach((object) => {
        object.emit("startFall");
      });
      setTimeout(() => {
        pinknoisePlayer.components.sound__pinknoise.stopSound();
      }, 7000);
      lampLights.forEach((light) => {
        light.emit("startFall");
      });
    }, 3000);
  });

  sol.addEventListener("startPosition", () => {
    childrenPlayer.components.sound.stopSound();
  });

  fallingObjects.forEach((object) => {
    object.addEventListener("animationcomplete__fall", () => {
      completedFalls += 1;

      if (completedFalls !== fallingObjects.length || startPositionDone) {
        return;
      }

      sol.emit("startPosition");
      startPositionDone = true;
    });
  });
});
