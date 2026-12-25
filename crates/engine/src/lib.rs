//! Wildlife Network Studio engine: everything the desktop app does, usable from the `wlnw` command line too.
pub mod agreement;
pub mod audio;
pub mod batdetect;
pub mod birdnet;
pub mod camtrap;
pub mod credits;
pub mod download;
pub mod export;
pub mod files;
pub mod frames;
pub mod history;
pub mod images;
pub mod import;
pub mod live;
pub mod meta;
pub mod models;
pub mod occupancy;
pub mod online;
pub mod perch;
pub mod photo;
pub mod publish;
pub mod remove;
pub mod review;
pub mod run;
pub mod scan;
pub mod sensitive;
pub mod share;
pub mod sightings;
pub mod store;
pub mod video;
pub mod wnc;

/// Review clips are played and drawn at 48 kHz.
pub const SR: u32 = 48_000;
