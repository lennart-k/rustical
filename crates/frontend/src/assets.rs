use rust_embed::RustEmbed;
use std::{
    borrow::Cow,
    future::ready,
    io::Cursor,
    pin::Pin,
    time::{Duration, SystemTime},
};
use tokio::io::{AsyncRead, AsyncSeek};

#[derive(Clone, RustEmbed, Default)]
#[folder = "solid-frontend/dist"]
#[prefix = "/"]
#[allow(dead_code)] // Since this is not used with the frontend-dev feature
pub struct Assets;

#[derive(Debug, Clone)]
pub struct Metadata {
    len: usize,
    last_modified: Option<u64>,
}

pub struct File {
    cursor: Cursor<Cow<'static, [u8]>>,
    metadata: Metadata,
}

impl tower_http::services::fs::File for File {
    type Metadata = Metadata;
    type MetadataFuture<'a> = std::future::Ready<std::io::Result<Self::Metadata>>;

    fn metadata(&self) -> Self::MetadataFuture<'_> {
        std::future::ready(Ok(self.metadata.clone()))
    }
}

impl AsyncSeek for File {
    fn start_seek(mut self: Pin<&mut Self>, position: std::io::SeekFrom) -> std::io::Result<()> {
        AsyncSeek::start_seek(Pin::new(&mut self.cursor), position)
    }

    fn poll_complete(
        mut self: Pin<&mut Self>,
        cx: &mut std::task::Context<'_>,
    ) -> std::task::Poll<std::io::Result<u64>> {
        AsyncSeek::poll_complete(Pin::new(&mut self.cursor), cx)
    }
}

impl AsyncRead for File {
    fn poll_read(
        mut self: std::pin::Pin<&mut Self>,
        cx: &mut std::task::Context<'_>,
        buf: &mut tokio::io::ReadBuf<'_>,
    ) -> std::task::Poll<std::io::Result<()>> {
        AsyncRead::poll_read(Pin::new(&mut self.cursor), cx, buf)
    }
}

impl tower_http::services::fs::Metadata for Metadata {
    fn is_dir(&self) -> bool {
        false
    }

    fn modified(&self) -> std::io::Result<std::time::SystemTime> {
        if let Some(last_modified) = self.last_modified
            && let Some(modified) =
                SystemTime::UNIX_EPOCH.checked_add(Duration::new(last_modified, 0))
        {
            Ok(modified)
        } else {
            Err(std::io::Error::other("invalid modified date"))
        }
    }

    fn len(&self) -> u64 {
        self.len as u64
    }
}

impl tower_http::services::fs::Backend for Assets {
    type File = File;
    type Metadata = Metadata;
    type OpenFuture = std::future::Ready<std::io::Result<Self::File>>;
    type MetadataFuture = std::future::Ready<std::io::Result<Self::Metadata>>;

    fn metadata(&self, path: std::path::PathBuf) -> Self::MetadataFuture {
        if let Some(file) = path.to_str().and_then(Self::get) {
            ready(Ok(Metadata {
                len: file.data.len(),
                last_modified: file.metadata.last_modified(),
            }))
        } else {
            ready(Err(std::io::Error::new(
                std::io::ErrorKind::NotFound,
                "file not found",
            )))
        }
    }

    fn open(&self, path: std::path::PathBuf) -> Self::OpenFuture {
        if let Some(file) = path.to_str().and_then(Self::get) {
            ready(Ok(File {
                metadata: Metadata {
                    len: file.data.len(),
                    last_modified: file.metadata.last_modified(),
                },
                cursor: Cursor::new(file.data),
            }))
        } else {
            ready(Err(std::io::Error::new(
                std::io::ErrorKind::NotFound,
                "file not found",
            )))
        }
    }
}
