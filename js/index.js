"use strict";
(() => {
  // src/config.ts
  var API_CONFIG = {
    BASE_URL: "https://webetu.iutnc.univ-lorraine.fr/www/canals5/phox/api",
    FETCH_OPTIONS: {
      credentials: "include"
    }
  };

  // src/photoloader.ts
  function loadPicture(idPicture) {
    const url = `${API_CONFIG.BASE_URL}/photos/${idPicture}`;
    return fetch(url, API_CONFIG.FETCH_OPTIONS).then((response) => {
      if (!response.ok) {
        throw new Error(`Erreur lors du chargement de la photo ${idPicture} (Status: ${response.status})`);
      }
      return response.json();
    }).catch((error) => {
      console.error(`[Photoloader] Error:`, error);
      throw error;
    });
  }
  function loadResource(uri) {
    let url = uri;
    if (url && !url.startsWith("http")) {
      url = `https://webetu.iutnc.univ-lorraine.fr${uri}`;
    }
    return fetch(url, API_CONFIG.FETCH_OPTIONS).then((response) => {
      if (!response.ok) {
        throw new Error(`Erreur lors du chargement de la ressource : ${uri} (Status: ${response.status})`);
      }
      return response.json();
    }).catch((error) => {
      console.error(`[Photoloader] loadResource Error:`, error);
      throw error;
    });
  }

  // src/ui.ts
  function displayPicture(photo) {
    const targetZone = document.querySelector("#la_photo");
    if (!targetZone) return;
    const data = photo.photo ? photo.photo : photo;
    let imgUrl = "";
    if (data.url) {
      imgUrl = typeof data.url === "object" ? data.url.href : String(data.url);
    }
    if (imgUrl && !imgUrl.startsWith("http")) {
      imgUrl = `https://webetu.iutnc.univ-lorraine.fr${imgUrl}`;
    }
    const contextData = {
      id: data.id,
      titre: data.titre,
      description: data.descr,
      mime: data.type,
      width: data.width,
      height: data.height,
      url: imgUrl
    };
    const templateElement = document.querySelector("#template_photo");
    const templateSource = templateElement?.innerHTML;
    if (templateSource) {
      const template = Handlebars.compile(templateSource);
      targetZone.innerHTML = template(contextData);
    } else {
      console.error("Impossible de trouver le template #template_photo dans le HTML.");
    }
  }
  function displayCategory(categorie) {
    const categorySpan = document.querySelector("#la_categorie span");
    if (!categorySpan) return;
    const data = categorie.categorie ? categorie.categorie : categorie;
    categorySpan.textContent = data.nom || "Inconnue";
  }
  function displayComments(commentaires) {
    const commentsList = document.querySelector("#les_commentaires");
    if (!commentsList) return;
    commentsList.innerHTML = "";
    let list = [];
    if (commentaires && commentaires.comments && Array.isArray(commentaires.comments)) {
      list = commentaires.comments;
    } else if (Array.isArray(commentaires)) {
      list = commentaires;
    }
    if (list.length === 0) {
      const li = document.createElement("li");
      li.textContent = "Aucun commentaire pour cette photo.";
      li.style.fontStyle = "italic";
      commentsList.appendChild(li);
      return;
    }
    list.forEach((comment) => {
      const li = document.createElement("li");
      const pseudo = comment.pseudo || "Anonyme";
      const texte = comment.content || "";
      li.innerHTML = `<strong>(${pseudo})</strong> ${texte}`;
      commentsList.appendChild(li);
    });
  }

  // src/gallery.ts
  var currentGalleryData = null;
  function loadGalleryFromUri(uri) {
    return loadResource(uri).then((data) => {
      currentGalleryData = data;
      return data;
    }).catch((error) => {
      console.error(`[Gallery] Erreur lors du chargement de l'URI : ${uri}`, error);
      throw error;
    });
  }
  function load() {
    return loadGalleryFromUri("/www/canals5/phox/api/photos");
  }
  function next() {
    const links = currentGalleryData?.links;
    if (links && links.next) {
      return loadGalleryFromUri(links.next.href);
    }
    return Promise.reject("Pas de page suivante");
  }
  function prev() {
    const links = currentGalleryData?.links;
    if (links && links.prev) {
      return loadGalleryFromUri(links.prev.href);
    }
    return Promise.reject("Pas de page pr\xE9c\xE9dente");
  }
  function first() {
    const links = currentGalleryData?.links;
    if (links && links.first) {
      return loadGalleryFromUri(links.first.href);
    }
    return Promise.reject("Pas de premi\xE8re page");
  }
  function last() {
    const links = currentGalleryData?.links;
    if (links && links.last) {
      return loadGalleryFromUri(links.last.href);
    }
    return Promise.reject("Pas de derni\xE8re page");
  }
  function getNextPhotoId(currentId) {
    if (!currentGalleryData || !currentGalleryData.photos) return null;
    const photos = currentGalleryData.photos;
    const index = photos.findIndex((p) => String(p.photo.id) === String(currentId));
    if (index !== -1 && index < photos.length - 1) {
      return String(photos[index + 1].photo.id);
    }
    return null;
  }
  function getPrevPhotoId(currentId) {
    if (!currentGalleryData || !currentGalleryData.photos) return null;
    const photos = currentGalleryData.photos;
    const index = photos.findIndex((p) => String(p.photo.id) === String(currentId));
    if (index > 0) {
      return String(photos[index - 1].photo.id);
    }
    return null;
  }

  // src/gallery_ui.ts
  function display_galerie(galleryDonnees) {
    let galleryZone = document.querySelector("#la_galerie");
    if (!galleryZone) {
      const main = document.querySelector("main");
      const newSection = document.createElement("section");
      newSection.id = "la_galerie";
      newSection.style.display = "grid";
      newSection.style.gridTemplateColumns = "repeat(auto-fill, minmax(150px, 1fr))";
      newSection.style.gap = "15px";
      newSection.style.marginBottom = "30px";
      main?.insertBefore(newSection, document.querySelector("#la_photo"));
      galleryZone = newSection;
    }
    const photosList = galleryDonnees.photos || [];
    if (photosList.length === 0) {
      galleryZone.innerHTML = "<p>Aucune photo disponible dans la galerie.</p>";
      return;
    }
    let htmlContent = "";
    photosList.forEach((item) => {
      const photo = item.photo;
      if (photo) {
        let thumbUrl = photo.thumbnail?.href || "";
        if (thumbUrl && !thumbUrl.startsWith("http")) {
          thumbUrl = `https://webetu.iutnc.univ-lorraine.fr${thumbUrl}`;
        }
        htmlContent += `
                <div class="vignette" data-photoId="${photo.id}" style="cursor: pointer; border: 1px solid #ddd; padding: 8px; text-align: center; background: #fff; border-radius: 4px;">
                    <img src="${thumbUrl}" alt="${photo.titre}" style="max-width: 100%; height: 100px; object-fit: cover; border-radius: 2px;">
                    <p style="font-size: 11px; margin: 5px 0 0 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; font-weight: bold;">${photo.titre}</p>
                </div>
            `;
      }
    });
    galleryZone.innerHTML = htmlContent;
  }

  // src/index.ts
  function getPicture(id) {
    const h1Element = document.querySelector("h1");
    if (h1Element) {
      h1Element.textContent = `Photo${id}`;
    }
    loadPicture(id).then((photo) => {
      displayPicture(photo);
      const links = photo.links || photo.photo && photo.photo.links;
      if (links) {
        if (links.categorie) {
          loadResource(links.categorie.href).then((catData) => displayCategory(catData)).catch((err) => console.error(err));
        }
        const commentsLink = links.commentaires || links.comments;
        if (commentsLink) {
          loadResource(commentsLink.href).then((commData) => {
            displayComments(commData);
            const lightbox = document.querySelector("#lightbox");
            if (lightbox && lightbox.style.display === "flex") {
              syncLightboxContent();
            }
          }).catch((err) => console.error(err));
        }
      }
    }).catch((err) => console.error(err));
  }
  function syncLightboxContent() {
    const originalContent = document.querySelector("#la_photo");
    const lightboxContent = document.querySelector("#lightbox_content");
    if (originalContent && lightboxContent) {
      lightboxContent.innerHTML = originalContent.innerHTML;
      const textElements = lightboxContent.querySelectorAll("h4, p, li, span");
      textElements.forEach((el) => el.style.color = "#fff");
    }
  }
  window.addEventListener("DOMContentLoaded", () => {
    let hash = window.location.hash;
    let photoId = 105;
    if (hash) {
      photoId = hash.replace("#", "");
    }
    getPicture(photoId);
    const refreshGalleryUi = (data) => {
      display_galerie(data);
    };
    load().then(refreshGalleryUi).catch((err) => console.error(err));
    document.querySelector("#btn_first")?.addEventListener("click", () => {
      first().then(refreshGalleryUi).catch((err) => console.warn(err));
    });
    document.querySelector("#btn_prev")?.addEventListener("click", () => {
      prev().then(refreshGalleryUi).catch((err) => console.warn(err));
    });
    document.querySelector("#btn_next")?.addEventListener("click", () => {
      next().then(refreshGalleryUi).catch((err) => console.warn(err));
    });
    document.querySelector("#btn_last")?.addEventListener("click", () => {
      last().then(refreshGalleryUi).catch((err) => console.warn(err));
    });
    const galleryContainer = document.querySelector("#la_galerie") || document.body;
    const lightbox = document.querySelector("#lightbox");
    galleryContainer.addEventListener("click", (event) => {
      const target = event.target;
      const vignette = target.closest(".vignette");
      if (vignette) {
        const clickedPhotoId = vignette.getAttribute("data-photoId");
        if (clickedPhotoId) {
          window.location.hash = clickedPhotoId;
          if (lightbox) {
            lightbox.style.display = "flex";
            syncLightboxContent();
          }
        }
      }
    });
    document.querySelector("#lightbox_close")?.addEventListener("click", () => {
      if (lightbox) lightbox.style.display = "none";
    });
    document.querySelector("#lightbox_prev")?.addEventListener("click", () => {
      const currentId = window.location.hash.replace("#", "") || "105";
      const prevId = getPrevPhotoId(currentId);
      if (prevId) {
        window.location.hash = prevId;
      } else {
        alert("Vous avez atteint la premi\xE8re image de cette page !");
      }
    });
    document.querySelector("#lightbox_next")?.addEventListener("click", () => {
      const currentId = window.location.hash.replace("#", "") || "105";
      const nextId = getNextPhotoId(currentId);
      if (nextId) {
        window.location.hash = nextId;
      } else {
        alert("Vous avez atteint la derni\xE8re image de cette page !");
      }
    });
  });
  window.addEventListener("hashchange", () => {
    const photoId = window.location.hash.replace("#", "");
    if (photoId) {
      getPicture(photoId);
      const lightbox = document.querySelector("#lightbox");
      if (lightbox && lightbox.style.display === "flex") {
        syncLightboxContent();
      }
    }
  });
})();
