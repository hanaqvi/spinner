import CoverArt from "../CoverArt/CoverArt"
import styles from "./ReleasePreview.module.css"

export default function ReleasePreview({ hovered }) {
    return (
        <aside className={styles.preview}>
            {hovered && (
                <>
                    <CoverArt
                        key={hovered.release.id}
                        releaseId={hovered.release.id}
                        alt={`${hovered.release.title} by ${hovered.artist}`}
                        size="100%"
                    />
                    <h2 className={styles.title}>{hovered.release.title}</h2>
                    <p className={styles.artist}>{hovered.artist}</p>
                </>
            )}
        </aside>
    );
}