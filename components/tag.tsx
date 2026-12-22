import { useEffect, useState } from "react";
// import resolveConfig from "tailwindcss/resolveConfig"
import tailwindConfig from "../tailwind.config"
import { doc, getDoc } from "firebase/firestore";
import { db } from "../src/config";
// Useful for getting details on the current tailwind setup
// const fullConfig = resolveConfig(tailwindConfig);

export function Tag({
    tagID,
    tagName
}: {
    tagID: string
    tagName: string
}) {
    const [tagNameColour, setTagNameColour] = useState<string>();
    const [tagNameBackground, setTagNameBackground] = useState<{isSolid: boolean, colour: string}>();

    useEffect(() => {
        const acquireLabels = async () => {
            const snapshot = await getColour(tagID);

            const tagColourBackground = 
                typeof snapshot === "string"
                    ? hexColourWithOpacity(snapshot, 30)
                    : `linear-gradient(90deg, ${snapshot
                        .map((colour) => hexColourWithOpacity(colour, 30))
                        .join(", ")})`;
            setTagNameBackground({isSolid: typeof snapshot === "string", colour: tagColourBackground});

            const textColour = Array.isArray(snapshot)
                ? snapshot[0]
                : snapshot;
            setTagNameColour(textColour);
        }
        acquireLabels();
    }, []);

    return (
        <div key={tagID}>
            {tagNameColour && (
                <div className="tag-container" style={ 
                    tagNameBackground.isSolid ? 
                        { backgroundColor: tagNameBackground.colour } : 
                        { backgroundImage: tagNameBackground.colour }}>
                    <p style={{ color: tagNameColour }}>{tagName}</p>
                </div>
            )}
        </div>
    )
}

async function getColour(tagID: string) {
    const labelRef = doc(db, "styling/labels");
    const snapshot = await getDoc(labelRef);
    
    const value = snapshot.get(tagID);

    // Rule out if the value is a string first
    if (typeof value === "string") {
        return value;
    }

    // If it's an array
    if (Array.isArray(value)) {
        const hexCodes = value as string[];
        return hexCodes;
    }

    return "#ffffff";
}

export function hexColourWithOpacity(hexColor: string, percentage: number) {
  // Ensure the hex string doesn't have an existing alpha channel
  const cleanHex = hexColor.replace('#', '');
  
  // Convert percentage (0-100) to a 0-255 decimal range
  const decimalValue = Math.round((percentage * 255) / 100);
  
  // Convert decimal to hexadecimal and pad with leading zero if needed
  const hexAlpha = decimalValue.toString(16).toUpperCase().padStart(2, '0');
  
  return `#${cleanHex}${hexAlpha}`;
};