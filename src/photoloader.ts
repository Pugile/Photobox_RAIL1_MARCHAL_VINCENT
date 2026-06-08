import { API_CONFIG } from "./config";

export function loadPicture(idPicture: number | string): Promise<any> {
    const url = `${API_CONFIG.BASE_URL}/photos/${idPicture}`;

    return fetch(url, API_CONFIG.FETCH_OPTIONS)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erreur lors du chargement de la photo ${idPicture} (Status: ${response.status})`);
            }
            return response.json();
        })
        .catch(error => {
            console.error(`[Photoloader] Error:`, error);
            throw error;
        });
}

export function loadResource(uri: string): Promise<any> {
    let url = uri;
    if (url && !url.startsWith("http")) {
        url = `https://webetu.iutnc.univ-lorraine.fr${uri}`;
    }

    return fetch(url, API_CONFIG.FETCH_OPTIONS)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erreur lors du chargement de la ressource : ${uri} (Status: ${response.status})`);
            }
            return response.json();
        })
        .catch(error => {
            console.error(`[Photoloader] loadResource Error:`, error);
            throw error;
        });
}