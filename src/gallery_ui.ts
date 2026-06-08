/**
 * Construit le markup HTML d'une galerie et l'insère dans le DOM
 * @param galleryDonnees Données brutes retournées par l'API
 */
export function display_galerie(galleryDonnees: any): void {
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

    photosList.forEach((item: any) => {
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