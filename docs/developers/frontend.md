# Frontend

The frontend is currently generated through [askama templates](https://askama.readthedocs.io/en/stable/) for server-side rendered pages
and uses Web Components for interactive elements.


Normally, content that will be statically served by the frontend module (i.e. stylesheet and web components) is embedded into the binary.
When running the dev profile (i.e. `cargo run`)  you can serve it from source to see changes without recompiling RustiCal.
