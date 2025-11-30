from flask import Flask, render_template, request, jsonify, send_from_directory
from compressor import compress_image, compress_with_vp8
import os

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'uploads'
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/compress', methods=['POST'])
def compress():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image uploaded'}), 400

        image_file = request.files['image']
        platform = request.form.get('platform', 'facebook')
        algorithm = request.form.get('algorithm', 'deflate')  # deflate, vp8, both

        if image_file.filename == '':
            return jsonify({'error': 'No selected file'}), 400

        input_path = os.path.join(app.config['UPLOAD_FOLDER'], image_file.filename)
        image_file.save(input_path)

        # Perform compression
        results = {}
        original_size = os.path.getsize(input_path) / (1024 * 1024)

        if algorithm in ('deflate', 'both'):
            deflate_out = os.path.join(app.config['UPLOAD_FOLDER'], f"deflate_{image_file.filename}")
            compress_image(input_path, deflate_out, platform)
            deflate_size = os.path.getsize(deflate_out) / (1024 * 1024)
            results['deflate'] = {
                'path': f"/uploads/{os.path.basename(deflate_out)}",
                'size': round(deflate_size, 2)
            }

        if algorithm in ('vp8', 'both'):
            vp8_out = os.path.join(app.config['UPLOAD_FOLDER'], f"vp8_{image_file.filename}.webp")
            compress_with_vp8(input_path, vp8_out)
            vp8_size = os.path.getsize(vp8_out) / (1024 * 1024)
            results['vp8'] = {
                'path': f"/uploads/{os.path.basename(vp8_out)}",
                'size': round(vp8_size, 2)
            }

        response = {
            'original_size': round(original_size, 2),
            'results': results
        }

        return jsonify(response)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)


if __name__ == '__main__':
    app.run(debug=True)
