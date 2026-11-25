"""Pull the footage the motion scenes show (aerial reveal, editor viewer, cleanup wipe, thumbnails) out of the
generated clips into film/media/. The motion project never reads assets/clips directly, so a clip can be replaced
and re-extracted without touching any scene code.

    python scripts/extract_media.py
"""
import os, shutil, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIPS = os.path.join(ROOT, 'assets', 'clips')
SHEETS = os.path.join(ROOT, 'assets', 'sheets')
OUT = os.path.join(ROOT, 'film', 'media')

# name: (clip, start s, duration s, width) -> film/media/<name>/f_0001.jpg ... at 24 fps
SEQUENCES = {
    'aerial':    ('c06-aerial.mp4',     0.0, 1.9, 1280),
    'viewer':    ('c08b-car-clean.mp4', 0.6, 4.3, 960),
    'car_van':   ('c08-car-van.mp4',    0.0, 4.2, 1920),
    'car_clean': ('c08b-car-clean.mp4', 0.0, 4.2, 1920),
}
# name: (source, time s or None for an image, width) -> film/media/stills/<name>.jpg
STILLS = {
    'car_front':   ('c08b-car-clean.mp4', 0.4, 640),
    'car_mid':     ('c08b-car-clean.mp4', 2.0, 640),
    'car_far':     ('c08b-car-clean.mp4', 4.0, 640),
    'car_van':     ('c08-car-van.mp4',    0.3, 960),
    'aerial_a':    ('c06-aerial.mp4',     0.2, 640),
    'aerial_b':    ('c06-aerial.mp4',     2.4, 640),
    'aerial_c':    ('c06-aerial.mp4',     3.8, 640),
    'kitchen':     ('c10-wide-pullback.mp4', 1.0, 640),
    'woman_cu':    ('c03-face-closeup.mp4', 2.6, 640),
    'woman_smile': ('c09-reaction.mp4',   2.0, 640),
    'woman_shock': ('c09-reaction.mp4',   4.6, 640),
    'coffee':      ('c07-pour.mp4',       2.0, 640),
    'machine':     ('c05-coffee-machine.mp4', 2.5, 640),
    'ssd':         ('c01-ssd-plug.mp4',   2.0, 640),
    'char_sheet':  ('char-turnaround.png', None, 640),
    'car_sheet':   ('car.png',            None, 640),
    'loc_road':    ('loc-mountain-road.png', None, 640),
    'loc_kitchen': ('loc-kitchen-table.png', None, 640),
    'props':       ('props.png',          None, 640),
}


def ff(*a):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *a], check=True)


def main():
    for name, (clip, ss, dur, w) in SEQUENCES.items():
        d = os.path.join(OUT, name); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        ff('-ss', str(ss), '-t', str(dur), '-i', os.path.join(CLIPS, clip),
           '-vf', f'fps=24,scale={w}:-2:flags=lanczos', '-q:v', '3', os.path.join(d, 'f_%04d.jpg'))
        print(name, len(os.listdir(d)), 'frames')
    sd = os.path.join(OUT, 'stills'); os.makedirs(sd, exist_ok=True)
    for name, (src, t, w) in STILLS.items():
        if t is None:
            ff('-i', os.path.join(SHEETS, src), '-vf', f'scale={w}:-2:flags=lanczos', '-q:v', '3', os.path.join(sd, name + '.jpg'))
        else:
            ff('-ss', str(t), '-i', os.path.join(CLIPS, src), '-frames:v', '1',
               '-vf', f'scale={w}:-2:flags=lanczos', '-q:v', '3', os.path.join(sd, name + '.jpg'))
    print('stills', len(os.listdir(sd)))


if __name__ == '__main__':
    main()
