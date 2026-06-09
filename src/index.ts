import { loadPicture, loadResource } from "./photoloader";
import { displayPicture, displayCategory, displayComments } from "./ui";
import * as gallery from "./gallery";
import * as galleryUi from "./gallery_ui";

function getPicture(id: number | string): void {
    const h1Element = document.querySelector("h1");
    if (h1Element) {
        h1Element.textContent = `Photo${id}`;
    }

    loadPicture(id)
        .then(photo => {
            displayPicture(photo);

            const links = photo.links || (photo.photo && photo.photo.links);
            if (links) {
                if (links.categorie) {
                    loadResource(links.categorie.href)
                        .then(catData => displayCategory(catData))
                        .catch(err => console.error(err));
                }

                const commentsLink = links.commentaires || links.comments;
                if (commentsLink) {
                    loadResource(commentsLink.href)
                        .then(commData => {
                            displayComments(commData);
                            
                           
                            const lightbox = document.querySelector("#lightbox") as HTMLElement;
                            if (lightbox && lightbox.style.display === "flex") {
                                syncLightboxContent();
                            }
                        })
                        .catch(err => console.error(err));
                }
            }
        })
        .catch(err => console.error(err));
}

function syncLightboxContent(): void {
    const originalContent = document.querySelector("#la_photo");
    const lightboxContent = document.querySelector("#lightbox_content");
    if (originalContent && lightboxContent) {
        lightboxContent.innerHTML = originalContent.innerHTML;
        
        const textElements = lightboxContent.querySelectorAll("h4, p, li, span");
        textElements.forEach((el: any) => el.style.color = "#fff");
    }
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
        const prevId = gallery.getPrevPhotoId(currentId);
        if (prevId) {
            window.location.hash = prevId;
        } else {
            alert("Vous avez atteint la première image de cette page !");
        }
    });

    document.querySelector("#lightbox_next")?.addEventListener("click", () => {
        const currentId = window.location.hash.replace("#", "") || "105";
        const nextId = gallery.getNextPhotoId(currentId);
        if (nextId) {
            window.location.hash = nextId;
        } else {
            alert("Vous avez atteint la dernière image de cette page !");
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