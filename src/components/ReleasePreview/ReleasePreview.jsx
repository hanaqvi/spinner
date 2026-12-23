import CoverArt from "../CoverArt/CoverArt"
import styles from "./ReleasePreview.module.css"

function formatDate(date) {
    if (!date) return null;
    if (date.length < 10) return date.slice(0, 4);
    return new Date(date).toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    });
}

function getDetails(release) {
    const group = release["release-group"];
    const unique = (items) => [...new Set(items.filter(Boolean))].join(", ");
    const country = release.country === "XW" ? "Worldwide"
        : release.country === "XE" ? "Europe"
            : release.country;

    return [
        ["Released", formatDate(release.date)],
        ["Type", unique([group?.["primary-type"], ...(group?.["secondary-types"] ?? [])])],
        ["Tracks", release["track-count"]],
        ["Format", unique(release.media?.map((m) => m.format) ?? [])],
        ["Label", unique(release["label-info"]?.map((l) => l.label?.name) ?? [])],
        ["Country", country],
    ].filter(([, value]) => value);
}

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
                    <dl className={styles.details}>
                        {getDetails(hovered.release).map(([label, value]) => (
                            <div key={label} className={styles.row}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                </>
            )}
        </aside>
    );
}