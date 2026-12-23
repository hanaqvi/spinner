import styles from "./ReleaseDetails.module.css";

const unique = (items) => [...new Set(items.filter(Boolean))].join(", ");

function formatDate(date) {
    if (!date) return null;
    if (date.length < 10) return date.slice(0, 4);
    return new Date(date).toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    });
}

export default function ReleaseDetails({ release }) {
    const group = release["release-group"];
    const media = release.media ?? [];
    const tracks = media.flatMap((m) => m.tracks ?? []);
    const totalMs = tracks.reduce((sum, t) => sum + (t.length ?? 0), 0);
    const country = { XW: "Worldwide", XE: "Europe" }[release.country] ?? release.country;

    const details = [
        ["Released", formatDate(release.date)],
        ["Type", unique([group?.["primary-type"], ...(group?.["secondary-types"] ?? [])])],
        ["Length", tracks.every((t) => t.length) && totalMs && `${Math.round(totalMs / 60000)} min`],
        ["Format", unique(media.map((m) => m.format))],
        ["Label", unique(release["label-info"]?.map((l) => l.label?.name) ?? [])],
        ["Country", country],
    ].filter(([, value]) => value);

    return (
        <dl className={styles.details}>
            {details.map(([label, value]) => (
                <div key={label} className={styles.row}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                </div>
            ))}
        </dl>
    );
}