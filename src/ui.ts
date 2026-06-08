import { API_CONFIG } from "./config";

export function displayPicture(photo: any): void {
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
        // @ts-ignore
        const template = Handlebars.compile(templateSource);
        targetZone.innerHTML = template(contextData);
    } else {
        console.error("Impossible de trouver le template #template_photo dans le HTML.");
    }
}

export function displayCategory(categorie: any): void {
    const categorySpan = document.querySelector("#la_categorie span");
    if (!categorySpan) return;

    const data = categorie.categorie ? categorie.categorie : categorie;
    categorySpan.textContent = data.nom || "Inconnue";
}

export function displayComments(commentaires: any): void {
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

    list.forEach((comment: any) => {
        const li = document.createElement("li");
        
        const pseudo = comment.pseudo || "Anonyme";
        const texte = comment.content || "";
        
        li.innerHTML = `<strong>(${pseudo})</strong> ${texte}`;
        commentsList.appendChild(li);
    });
}