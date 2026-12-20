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
    const [tagNameColour, setTagNameColour] = useState("#ffffff");
    const [tagBackgroundColour, setTagBackgroundColour] = useState("#ffffff");
    useEffect(() => {
        const acquireLabels = async () => {
            const tagNameColour = await getColour(tagID, false);
            const tagBackgroundColour = await getColour(tagID, true);
            setTagNameColour(tagNameColour);
            setTagBackgroundColour(tagBackgroundColour);
        }
        acquireLabels();
    }, []);

    return (
        <div key={tagID}>
            <div className="tag-container" style={{ backgroundColor: tagBackgroundColour }}>
                <p className="" style={{ color: tagNameColour }}>{tagName}</p>
            </div>
        </div>
    )
}

async function getColour(tagID: string, dark: boolean) {
    const labelRef = doc(db, "styling/labels");
    const snapshot = await getDoc(labelRef);
    if (snapshot.get(tagID)) {
        const hexCode = snapshot.get(tagID) as string;
        if (dark) {
            return hexColourWithOpacity(hexCode, 30);
        } else {
            return hexCode;
        }
    } else {
        return "#ffffff";
    }

    var tagColour = "#ffffff";
    // With tailwindcss v4, this is the new way to access colours from tailwind.config.js
    const colors = tailwindConfig.theme.extend.colors;
    Object.entries(colors).map((colour) => {
        if (tagID === colour[0]) {
            Object.entries(colour[1]).map((variant) => {
                const tagShade = dark? "200" : "50";
                if (tagShade === variant[0]) {
                    tagColour = variant[1] as string;
                }
            })
        }
    })
    return tagColour;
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