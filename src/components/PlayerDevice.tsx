import { useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from '@react-three/drei';
import {
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  SRGBColorSpace,
} from 'three';

export type DeviceView = 'front' | 'side' | 'back';

type PlayerDeviceProps = {
  view: DeviceView;
  resetKey: number;
};

const viewRotations: Record<DeviceView, [number, number, number]> = {
  front: [0.02, -0.18, 0],
  side: [0.02, -Math.PI / 2, 0],
  back: [0.02, Math.PI - 0.18, 0],
};

function makeDisplayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Unable to create the player display texture.');
  }

  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, '#142431');
  background.addColorStop(1, '#080d12');
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = '#bf7855';
  context.beginPath();
  context.roundRect(44, 66, 252, 300, 18);
  context.fill();
  context.fillStyle = '#e0b48d';
  context.beginPath();
  context.arc(170, 216, 92, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#253943';
  context.beginPath();
  context.arc(170, 216, 62, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#c87e58';
  context.beginPath();
  context.arc(170, 216, 22, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = 'rgba(255,255,255,.22)';
  context.beginPath();
  context.ellipse(126, 160, 62, 18, -0.7, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = '#d6e1e4';
  context.font = '600 23px Arial, sans-serif';
  context.fillText('NOW PLAYING', 344, 110);
  context.fillStyle = '#ffffff';
  context.font = '600 43px Arial, sans-serif';
  context.fillText('Blue Hour', 344, 190);
  context.fillStyle = '#a8b8bd';
  context.font = '28px Arial, sans-serif';
  context.fillText('An imagined track', 344, 235);

  context.fillStyle = 'rgba(255,255,255,.24)';
  context.fillRect(344, 310, 350, 4);
  context.fillStyle = '#d9a57e';
  context.fillRect(344, 310, 152, 4);
  context.fillStyle = '#bac8cc';
  context.font = '20px Arial, sans-serif';
  context.fillText('01:24', 344, 348);
  context.textAlign = 'right';
  context.fillText('03:42', 694, 348);
  context.textAlign = 'left';
  context.fillStyle = '#e0b48d';
  context.font = '24px Arial, sans-serif';
  context.fillText('♫', 348, 414);
  context.fillStyle = '#afbdc1';
  context.font = '18px Arial, sans-serif';
  context.fillText('PHASE 02 · AUDIO PREVIEW', 386, 414);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function makeBackLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Unable to create the back label texture.');
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#566168';
  context.textAlign = 'center';
  context.font = '600 34px Arial, sans-serif';
  context.fillText('POCKET / 01', 256, 91);
  context.font = '20px Arial, sans-serif';
  context.fillText('PORTABLE MUSIC PLAYER', 256, 132);
  context.font = '14px Arial, sans-serif';
  context.fillText('DESIGNED FOR THE LOVE OF LISTENING', 256, 170);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function FrontLabel({ text, position, size, color = '#d9dce0' }: {
  text: string;
  position: [number, number, number];
  size: [number, number];
  color?: string;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Unable to create a device label.');
    }
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '600 44px Arial, sans-serif';
    context.fillText(text, 256, 64);
    const label = new CanvasTexture(canvas);
    label.colorSpace = SRGBColorSpace;
    return label;
  }, [color, text]);

  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}

function ControlCap({ position, rotation = 0, size = [0.2, 0.28, 0.075] }: {
  position: [number, number, number];
  rotation?: number;
  size?: [number, number, number];
}) {
  return (
    <RoundedBox
      args={size}
      radius={0.075}
      smoothness={5}
      position={position}
      rotation={[0, 0, rotation]}
      castShadow
    >
      <meshPhysicalMaterial color="#c5c6c3" metalness={0.8} roughness={0.22} clearcoat={0.8} />
    </RoundedBox>
  );
}

function Screw({ position }: { position: [number, number, number] }) {
  const geometry = useMemo(() => new CylinderGeometry(0.035, 0.035, 0.018, 20), []);

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={[Math.PI / 2, 0, 0]}
      castShadow
    >
      <meshStandardMaterial color="#59636a" metalness={0.75} roughness={0.32} />
    </mesh>
  );
}

function DeviceModel({ view }: { view: DeviceView }) {
  const displayTexture = useMemo(() => makeDisplayTexture(), []);
  const backLabelTexture = useMemo(() => makeBackLabelTexture(), []);
  const screenPosition: [number, number, number] = [0, 1.12, 0.394];

  return (
    <group rotation={viewRotations[view]} scale={1.04}>
      <RoundedBox args={[2.38, 4.42, 0.48]} radius={0.28} smoothness={8} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#aeb4b6"
          metalness={0.82}
          roughness={0.24}
          clearcoat={0.86}
          clearcoatRoughness={0.2}
          envMapIntensity={1.2}
        />
      </RoundedBox>

      <RoundedBox
        args={[2.18, 4.2, 0.09]}
        radius={0.23}
        smoothness={8}
        position={[0, 0, 0.2]}
        castShadow
      >
        <meshPhysicalMaterial color="#c5c9c8" metalness={0.73} roughness={0.28} clearcoat={0.6} />
      </RoundedBox>

      <RoundedBox
        args={[1.94, 1.57, 0.13]}
        radius={0.17}
        smoothness={7}
        position={[0, 1.12, 0.285]}
        castShadow
      >
        <meshPhysicalMaterial color="#4d555b" metalness={0.68} roughness={0.26} clearcoat={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[1.76, 1.39, 0.045]}
        radius={0.11}
        smoothness={6}
        position={[0, 1.12, 0.369]}
      >
        <meshStandardMaterial color="#071015" roughness={0.16} metalness={0.16} />
      </RoundedBox>
      <mesh position={screenPosition}>
        <planeGeometry args={[1.64, 1.09]} />
        <meshBasicMaterial map={displayTexture} toneMapped={false} />
      </mesh>

      <mesh position={[0, -0.1, 0.26]}>
        <torusGeometry args={[0.66, 0.035, 12, 72]} />
        <meshPhysicalMaterial color="#737d82" metalness={0.86} roughness={0.2} clearcoat={0.8} />
      </mesh>
      <ControlCap position={[0, 0.46, 0.32]} />
      <ControlCap position={[0, -0.66, 0.32]} />
      <ControlCap position={[-0.55, -0.1, 0.32]} rotation={Math.PI / 2} />
      <ControlCap position={[0.55, -0.1, 0.32]} rotation={Math.PI / 2} />

      <RoundedBox args={[0.4, 0.4, 0.1]} radius={0.12} smoothness={6} position={[0, -0.1, 0.34]} castShadow>
        <meshPhysicalMaterial color="#d7d4cb" metalness={0.76} roughness={0.2} clearcoat={1} />
      </RoundedBox>
      <mesh position={[0, -0.1, 0.397]}>
        <circleGeometry args={[0.13, 40]} />
        <meshStandardMaterial color="#59636a" metalness={0.65} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.1, 0.402]}>
        <circleGeometry args={[0.035, 32]} />
        <meshBasicMaterial color="#d5aa86" />
      </mesh>

      <RoundedBox args={[1.12, 0.34, 0.1]} radius={0.11} smoothness={6} position={[0, -1.32, 0.3]} castShadow>
        <meshPhysicalMaterial color="#868e91" metalness={0.72} roughness={0.26} clearcoat={0.78} />
      </RoundedBox>
      <FrontLabel text="LYRICS" position={[0, -1.32, 0.356]} size={[0.7, 0.15]} />
      <FrontLabel text="POCKET / 01" position={[0, 1.97, 0.253]} size={[0.72, 0.12]} color="#737b7f" />

      {[-1, 1].flatMap((x) =>
        [-1, 1].map((y) => (
          <Screw key={`front-${x}-${y}`} position={[x * 1.02, y * 1.99, 0.249]} />
        )),
      )}

      <RoundedBox args={[0.15, 0.6, 0.18]} radius={0.065} smoothness={5} position={[1.19, 0.78, 0]} castShadow>
        <meshPhysicalMaterial color="#778187" metalness={0.74} roughness={0.25} />
      </RoundedBox>
      <RoundedBox args={[0.14, 0.32, 0.16]} radius={0.05} smoothness={5} position={[1.19, 0.12, 0]} castShadow>
        <meshPhysicalMaterial color="#737d82" metalness={0.72} roughness={0.25} />
      </RoundedBox>

      <RoundedBox args={[1.94, 3.8, 0.09]} radius={0.2} smoothness={7} position={[0, 0, -0.2]}>
        <meshStandardMaterial color="#a4aaab" metalness={0.7} roughness={0.35} />
      </RoundedBox>
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((y) => (
          <Screw key={`back-${x}-${y}`} position={[x * 0.83, y * 1.72, -0.248]} />
        )),
      )}
      <mesh position={[0, 0, -0.247]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.5, 0.75]} />
        <meshBasicMaterial map={backLabelTexture} transparent side={DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function DeviceControls({ resetKey }: { resetKey: number }) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0.2, 8.2);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, resetKey]);

  return (
    <OrbitControls
      key={resetKey}
      makeDefault
      enablePan={false}
      minDistance={6.2}
      maxDistance={10}
      minPolarAngle={0.42}
      maxPolarAngle={Math.PI - 0.42}
      rotateSpeed={0.7}
      zoomSpeed={0.8}
      enableDamping
      dampingFactor={0.08}
    />
  );
}

function Scene({ view, resetKey }: PlayerDeviceProps) {
  return (
    <>
      <color attach="background" args={['#f1f0eb']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 5]} intensity={3.1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 1, -3]} intensity={2.2} color="#d5e0e5" />
      <spotLight position={[1, 4, -5]} intensity={18} angle={0.5} penumbra={0.7} />
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={3.2} position={[-4, 2, 4]} scale={[3, 5, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[4, 1, -3]} scale={[2, 4, 1]} />
        <Lightformer form="rect" intensity={2} position={[0, 6, 0]} scale={[5, 1, 1]} />
      </Environment>
      <DeviceModel view={view} />
      <ContactShadows
        position={[0, -2.72, 0]}
        opacity={0.34}
        scale={6}
        blur={2.5}
        far={5}
        resolution={512}
        color="#465058"
      />
      <DeviceControls resetKey={resetKey} />
    </>
  );
}

export function PlayerDevice(props: PlayerDeviceProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.2, 8.2], fov: 34 }}
      dpr={[1, 1.7]}
      shadows
      gl={{ antialias: true, alpha: false }}
      onCreated={({ gl }) => {
        gl.setClearColor('#f1f0eb');
      }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
