import { Canvas, Circle, RadialGradient, vec } from '@shopify/react-native-skia';

/**
 * Static Skia Canvas with two overlapping radial gradient blobs.
 * Purely decorative — no worklets, no Reanimated integration.
 * Position: absolute, renders behind sibling content.
 */
export default function SkiaBackdrop({ width, height }) {
  return (
    <Canvas style={{ position: 'absolute', width, height }}>
      {/* Soft blue blob — top-left */}
      <Circle cx={width * 0.15} cy={height * 0.3} r={width * 0.45}>
        <RadialGradient
          c={vec(width * 0.15, height * 0.3)}
          r={width * 0.45}
          colors={['rgba(33,150,243,0.18)', 'rgba(33,150,243,0)']}
        />
      </Circle>
      {/* Warm orange blob — bottom-right */}
      <Circle cx={width * 0.85} cy={height * 0.75} r={width * 0.4}>
        <RadialGradient
          c={vec(width * 0.85, height * 0.75)}
          r={width * 0.4}
          colors={['rgba(230,81,0,0.14)', 'rgba(230,81,0,0)']}
        />
      </Circle>
    </Canvas>
  );
}
