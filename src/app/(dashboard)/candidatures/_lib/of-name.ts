/** "de Belvo", "d'Orée". */
export const ofName = (name: string) => (/^[aeiouœæ]/i.test(name.trim().normalize("NFD")) ? `d'${name}` : `de ${name}`)
