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
                        .catch(err => console.error("Erreur catégorie :", err));
                }

                const commentsLink = links.commentaires || links.comments;
                if (commentsLink) {
                    loadResource(commentsLink.href)
                        .then(commData => displayComments(commData))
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

    gallery.load()
        .then(refreshGalleryUi)
        .catch(err => console.error("Échec galerie initiale :", err));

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
    
    galleryContainer.addEventListener("click", (event: Event) => {
        const target = event.target as HTMLElement;
        
        const vignette = target.closest(".vignette") as HTMLElement;
        
        if (vignette) {
            const clickedPhotoId = vignette.getAttribute("data-photoId");
            
            if (clickedPhotoId) {
                window.location.hash = clickedPhotoId;
            }
        }
    });
});

window.addEventListener("hashchange", () => {
    const photoId = window.location.hash.replace("#", "");
    if (photoId) {
        getPicture(photoId);
    }
});