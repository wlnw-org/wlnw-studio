//! Protected species (sea turtles, poached mammals and other taxa people hunt or disturb). Their records leave Studio only
//! rounded to whole degrees (about 110 km), with no site name or file name, so not even wlnw.org holds the exact place.
//! The list is a copy of scripts/sensitive_species.txt in the wildnetwork repository: copy it again when that changes.
use sha2::{Digest, Sha256};
use std::collections::HashSet;
use std::sync::OnceLock;

const LIST: &str = include_str!("sensitive_taxa.txt");

fn taxa() -> &'static HashSet<String> {
    static T: OnceLock<HashSet<String>> = OnceLock::new();
    T.get_or_init(|| LIST.lines().map(str::trim).filter(|l| !l.is_empty() && !l.starts_with('#')).map(str::to_lowercase).collect())
}

/// True when a scientific name, or its genus, is on the list (same rule as the site's isSensitiveName).
pub fn is_sensitive(scientific: &str) -> bool {
    let s = scientific.trim().to_lowercase();
    let genus = s.split_whitespace().next().unwrap_or("");
    !s.is_empty() && (taxa().contains(&s) || taxa().contains(genus))
}

/// The centre of the whole-degree square holding a coordinate, as the site rounds protected species.
pub fn round_degree(v: f64) -> f64 { v.floor() + 0.5 }

/// A stand-in for the site name: the same recorder keeps the same label, but the name itself is not sent.
pub fn site_label(site: &str) -> String {
    let h = Sha256::digest(site.as_bytes());
    format!("protected-{}", hex::encode(&h[..4]))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn matches_species_genus_and_case() {
        assert!(is_sensitive("Dugong dugon"));
        assert!(is_sensitive("Chelonia mydas"));
        assert!(is_sensitive("caretta caretta"));
        assert!(!is_sensitive("Erithacus rubecula"));
        assert!(!is_sensitive(""));
    }
    #[test]
    fn rounds_to_square_centre() {
        assert_eq!(round_degree(51.4321), 51.5);
        assert_eq!(round_degree(-0.1), -0.5);
        assert_eq!(site_label("Smith farm"), site_label("Smith farm"));
        assert!(!site_label("Smith farm").contains("Smith"));
    }
}
