import argparse
import sys


def main() -> int:
    parser = argparse.ArgumentParser(description="Download OpenBMB VoxCPM2 weights to local Hugging Face cache")
    parser.add_argument("--model", default="openbmb/VoxCPM2", help="Hugging Face repo id (default: openbmb/VoxCPM2)")
    args = parser.parse_args()

    print(f"[INFO] Downloading model '{args.model}' from Hugging Face...")
    print("[INFO] First-time download is several GB; please keep this window open until complete.\n")

    try:
        from huggingface_hub import snapshot_download

        local_path = snapshot_download(repo_id=args.model)
        print(f"\n[OK] Model '{args.model}' is ready at: {local_path}")
        return 0
    except Exception as exc:
        print(f"\n[ERROR] Failed to download model '{args.model}': {exc}", file=sys.stderr)
        print("[HINT] You can retry later by running: .venv\\Scripts\\python.exe download_model.py", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
