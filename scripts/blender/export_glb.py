"""GLB export with the project's fixed settings.

blender -b assets/source/<name>.blend --python scripts/blender/export_glb.py -- assets/glb/<name>.glb
"""
import sys
from pathlib import Path

import bpy


def export(path):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        export_yup=True,  # Blender +Y (nose) -> glTF -Z, the web app's forward
        export_apply=True,
        export_animation_mode="NLA_TRACKS",  # NLA track name = clip name
        export_anim_slide_to_zero=True,
        export_influence_nb=4,
        use_active_scene=True,
    )
    assert result == {"FINISHED"}, result


if __name__ == "__main__":
    export(sys.argv[sys.argv.index("--") + 1])
