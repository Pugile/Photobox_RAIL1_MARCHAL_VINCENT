import { loadPicture, loadResource } from "./photoloader";
import { displayPicture, displayCategory, displayComments } from "./ui";
import * as gallery from "./gallery";
import * as galleryUi from "./gallery_ui";


function syncLightbox(): void {
    const originalContent = document.querySelector("#la_photo");
    const lightboxContent = document.querySelector("#lightbox_content");
    const lightbox = document.querySelector("#lightbox") as HTMLElement;

    if (originalContent && lightboxContent && lightbox && lightbox.classList.contains("active")) {
        lightboxContent.innerHTML = originalContent.innerHTML;
    }
}

function getPicture(id: number | string): void {
    const h1Element = document.querySelector("h1");
    if (h1Element) {
        h1Element.textContent = `Photo${id}`;
    }

    loadPicture(id)
        .then(photo => {
            displayPicture(photo);
            syncLightbox();

            const links = photo.links || (photo.photo && photo.photo.links);
            if (links) {
                if (links.categorie) {
                    loadResource(links.categorie.href)
                        .then(catData => {
                            displayCategory(catData);
                            syncLightbox();
                        })
                        .catch(err => console.error("Erreur catégorie :", err));
                }

                const commentsLink = links.commentaires || links.comments;
                if (commentsLink) {
                    loadResource(commentsLink.href)
                        .then(commData => {
                            displayComments(commData);
                            syncLightbox();
                        })
                        .catch(err => console.error("Erreur commentaires :", err));
                }
            }
        })
        .catch(err => {
            console.error(`Erreur globale getPicture pour l'ID ${id} :`, err);
        });
}

window.addEventListener("DOMContentLoaded", () => {
    let hash = window.location.hash;
    let photoId: string | number = 105;

    if (hash) {
        photoId = hash.replace("#", "");
    }

    getPicture(photoId);

    const refreshGalleryUi = (data: any) => {
        galleryUi.display_galerie(data);
    };

    gallery.load().then(refreshGalleryUi).catch(err => console.error(err));

    // Listeners Pagination
    document.querySelector("#btn_first")?.addEventListener("click", () => {
        gallery.first().then(refreshGalleryUi).catch(err => console.warn(err));
    });
    document.querySelector("#btn_prev")?.addEventListener("click", () => {
        gallery.prev().then(refreshGalleryUi).catch(err => console.warn(err));
    });
    document.querySelector("#btn_next")?.addEventListener("click", () => {
        gallery.next().then(refreshGalleryUi).catch(err => console.warn(err));
    });
    document.querySelector("#btn_last")?.addEventListener("click", () => {
        gallery.last().then(refreshGalleryUi).catch(err => console.warn(err));
    });

    const galleryContainer = document.querySelector("#la_galerie") || document.body;
    const lightbox = document.querySelector("#lightbox") as HTMLElement;

    galleryContainer.addEventListener("click", (event: Event) => {
        const target = event.target as HTMLElement;
        const vignette = target.closest(".vignette") as HTMLElement;
        
        if (vignette) {
            const clickedPhotoId = vignette.getAttribute("data-photoId");
            if (clickedPhotoId) {
                window.location.hash = clickedPhotoId;
                if (lightbox) {
                    lightbox.classList.add("active");
                    syncLightbox();
                }
            }
        }
    });

    document.querySelector("#lightbox_close")?.addEventListener("click", () => {
        if (lightbox) {
            lightbox.classList.remove("active");
        }
    });

    document.querySelector("#lightbox_prev")?.addEventListener("click", () => {
        const currentId = window.location.hash.replace("#", "") || "105";
        const prevId = gallery.getPrevPhotoId(currentId);
        if (prevId) {
            window.location.hash = prevId;
        } else {
            console.log("Première image de la liste atteinte.");
        }
    });

    document.querySelector("#lightbox_next")?.addEventListener("click", () => {
        const currentId = window.location.hash.replace("#", "") || "105";
        const nextId = gallery.getNextPhotoId(currentId);
        if (nextId) {
            window.location.hash = nextId;
        } else {
            console.log("Dernière image de la liste atteinte.");
        }
    });
});

window.addEventListener("hashchange", () => {
    const photoId = window.location.hash.replace("#", "");
    if (photoId) {
        getPicture(photoId);
        
        const lightbox = document.querySelector("#lightbox") as HTMLElement;
        if (lightbox && lightbox.style.display === "flex") {
            syncLightboxContent();
        }
    }
});