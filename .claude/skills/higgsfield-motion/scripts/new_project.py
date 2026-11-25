"""Start a new Higgsfield-Motion ad from the skill template.

    python .claude/skills/higgsfield-motion/scripts/new_project.py videos/<name>

Creates the project with the motion template (film/), the build scripts (scripts/), edl.json and README, plus empty
assets/sheets, assets/clips, assets/brand, audio, prompts, review and deliver folders. Nothing is generated or spent.
"""
import os, shutil, sys

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATE = os.path.join(SKILL, 'template')


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    dst = os.path.abspath(sys.argv[1])
    if os.path.exists(dst) and os.listdir(dst): sys.exit(f'{dst} exists and is not empty; pick a new folder')
    shutil.copytree(TEMPLATE, dst, dirs_exist_ok=True)
    for d in ('assets/sheets', 'assets/clips', 'assets/brand', 'film/media', 'audio', 'prompts', 'review', 'deliver', 'work'):
        os.makedirs(os.path.join(dst, d), exist_ok=True)
    for f in os.listdir(os.path.join(dst, 'film', 'brand')):
        if f.startswith('higgsfield'): shutil.copy(os.path.join(dst, 'film', 'brand', f), os.path.join(dst, 'assets', 'brand', f))
    print('created', dst)
    print('next: write the reference sheets and clips into assets/, fill film/config.js and edl.json, then')
    print('  python scripts/extract_media.py && python scripts/render.py && node scripts/capture.mjs film/index.html review --cues audio/cues.json')
    print('  python scripts/sound.py && python scripts/assemble.py')


if __name__ == '__main__':
    main()
