import { loadResource } from "./photoloader";

let currentGalleryData: any = null;

function loadGalleryFromUri(uri: string): Promise<any> {
    return loadResource(uri)
        .then(data => {
            currentGalleryData = data;
            return data;
        })
        .catch(error => {
            console.error(`[Gallery] Erreur lors du chargement de l'URI : ${uri}`, error);
            throw error;
        });
}

export function load(): Promise<any> {
    return loadGalleryFromUri("/www/canals5/phox/api/photos");
}

export function next(): Promise<any> {
    const links = currentGalleryData?.links;
    if (links && links.next) {
        return loadGalleryFromUri(links.next.href);
    }
    return Promise.reject("Pas de page suivante");
}

export function prev(): Promise<any> {
    const links = currentGalleryData?.links;
    if (links && links.prev) {
        return loadGalleryFromUri(links.prev.href);
    }
    return Promise.reject("Pas de page précédente");
}

export function first(): Promise<any> {
    const links = currentGalleryData?.links;
    if (links && links.first) {
        return loadGalleryFromUri(links.first.href);
    }
    return Promise.reject("Pas de première page");
}

export function last(): Promise<any> {
    const links = currentGalleryData?.links;
    if (links && links.last) {
        return loadGalleryFromUri(links.last.href);
    }
    return Promise.reject("Pas de dernière page");
}

export function getCurrentGallery(): any {
    return currentGalleryData;
}