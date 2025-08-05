import { useState, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Cropper from 'react-easy-crop';
import getCroppedImg from '@/utils/cropImage';

export default function SocialExport() {
  const [quizData, setQuizData] = useState({
    name: '',
    relationship: '',
    memory: '',
    traits: '',
  });
  const [eulogyText, setEulogyText] = useState('');
  const [socialPost, setSocialPost] = useState('');
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [imageURL, setImageURL] = useState(null);
  const fileInputRef = useRef(null);

  const generateEulogy = async () => {
    const res = await fetch('/api/generate-eulogy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quizData),
    });
    const data = await res.json();
    setEulogyText(data.eulogy);
  };

  const generatePost = async (platform) => {
    if (!eulogyText) return;
    setLoading(true);

    try {
      const res = await fetch('/api/generate-post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ eulogy: eulogyText, platform }),
      });

      const data = await res.json();
      setSocialPost(data.post);
    } catch (err) {
      console.error('Failed to generate post:', err);
      setSocialPost('Error generating post.');
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleImage(file);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    handleImage(file);
  };

  const handleImage = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageURL(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = async (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const showCroppedImage = async () => {
    try {
      const croppedImage = await getCroppedImg(imageURL, croppedAreaPixels);
      setImage(croppedImage);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-xl rounded-2xl border border-gray-100">
      <h1 className="text-3xl font-semibold text-gray-800 mb-6 text-center">🕊️ AI-Powered Eulogy Creator</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <input
          type="text"
          placeholder="Name of the loved one"
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={quizData.name}
          onChange={(e) => setQuizData({ ...quizData, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Your relationship to them"
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={quizData.relationship}
          onChange={(e) => setQuizData({ ...quizData, relationship: e.target.value })}
        />
        <input
          type="text"
          placeholder="A favorite memory you shared"
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={quizData.memory}
          onChange={(e) => setQuizData({ ...quizData, memory: e.target.value })}
        />
        <input
          type="text"
          placeholder="Words that describe them (e.g., kind, funny)"
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={quizData.traits}
          onChange={(e) => setQuizData({ ...quizData, traits: e.target.value })}
        />
      </div>

      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        className="mb-6 p-4 text-center border-2 border-dashed border-gray-300 rounded-lg"
      >
        <label className="block mb-2 text-sm font-medium text-gray-700">Drag & drop a tribute image or click to upload</label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="mx-auto block"
        />
      </div>

      {imageURL && !image && (
        <div className="relative h-64 w-full mb-6">
          <Cropper
            image={imageURL}
            crop={crop}
            zoom={zoom}
            aspect={4 / 3}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
          <div className="text-center mt-4">
            <Button onClick={showCroppedImage}>Crop Image</Button>
          </div>
        </div>
      )}

      {image && (
        <div className="mb-8 text-center">
          <img src={image} alt="Cropped tribute" className="mx-auto rounded-md max-h-64 object-contain" />
        </div>
      )}

      <div className="mb-8 text-center">
        <Button onClick={generateEulogy}>✨ Generate Eulogy</Button>
      </div>

      <div className="mb-10">
        <h2 className="text-xl font-medium text-gray-700 mb-2">📝 Generated Eulogy</h2>
        <Textarea
          placeholder="Generated eulogy will appear here..."
          className="h-40"
          value={eulogyText}
          onChange={(e) => setEulogyText(e.target.value)}
        />
      </div>

      <h2 className="text-xl font-medium text-gray-700 mb-4">📲 Social Media Tribute Generator</h2>
      <Tabs defaultValue="facebook" className="mb-4">
        <TabsList>
          <TabsTrigger value="facebook" onClick={() => generatePost('facebook')}>Facebook</TabsTrigger>
          <TabsTrigger value="twitter" onClick={() => generatePost('twitter')}>Twitter/X</TabsTrigger>
          <TabsTrigger value="instagram" onClick={() => generatePost('instagram')}>Instagram</TabsTrigger>
          <TabsTrigger value="linkedin" onClick={() => generatePost('linkedin')}>LinkedIn</TabsTrigger>
        </TabsList>
        <TabsContent value="facebook">
          <Textarea readOnly value={loading ? 'Generating...' : socialPost} />
        </TabsContent>
        <TabsContent value="twitter">
          <Textarea readOnly value={loading ? 'Generating...' : socialPost} />
        </TabsContent>
        <TabsContent value="instagram">
          <Textarea readOnly value={loading ? 'Generating...' : socialPost} />
        </TabsContent>
        <TabsContent value="linkedin">
          <Textarea readOnly value={loading ? 'Generating...' : socialPost} />
        </TabsContent>
      </Tabs>

      <div className="text-center">
        <Button onClick={() => navigator.clipboard.writeText(socialPost)} disabled={!socialPost}>
          📋 Copy to Clipboard
        </Button>
      </div>
    </div>
  );
}
