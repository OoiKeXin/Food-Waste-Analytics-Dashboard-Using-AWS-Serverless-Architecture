import * as THREE from 'three';
import { latLongToVector3 } from './markers.js';

export let connectionCurves = [];
export let glowSpheres = [];

export function getGreatCirclePoints(p1, p2, segments = 70) {
    const points = [];
    const v1 = p1.clone().normalize();
    const v2 = p2.clone().normalize();
    const angle = v1.angleTo(v2);

    for (let i = 0; i <= segments; i++) {
        const theta = angle * i / segments;
        const point = v1.clone().multiplyScalar(Math.sin(angle - theta))
            .add(v2.clone().multiplyScalar(Math.sin(theta)))
            .divideScalar(Math.sin(angle))
            .normalize()
            .multiplyScalar(1.235);
        points.push(point);
    }

    return points;
}

function createCurveLine(p1, p2) {
    const geometry = new THREE.BufferGeometry().setFromPoints(getGreatCirclePoints(p1, p2));
    const material = new THREE.LineBasicMaterial({
        color: 0xc084fc,
        transparent: true,
        opacity: 0.65
    });
    return new THREE.Line(geometry, material);
}

export function updateConnectionCurves(scene, selectedCountries, countriesData) {
    if (!scene) return;

    connectionCurves.forEach(curve => scene.remove(curve));
    glowSpheres.forEach(sphere => scene.remove(sphere));
    connectionCurves = [];
    glowSpheres = [];

    if (selectedCountries.length < 2) return;

    const positions = selectedCountries
        .map(countryName => countriesData.find(country => country.country === countryName))
        .filter(Boolean)
        .map(country => latLongToVector3(country.lat, country.lon, 1.22));

    for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
            const curveLine = createCurveLine(positions[i], positions[j]);
            scene.add(curveLine);
            connectionCurves.push(curveLine);

            const glowMaterial = new THREE.MeshStandardMaterial({
                color: 0xc084fc,
                emissive: 0xa855f7,
                emissiveIntensity: 0.4
            });
            const sphere1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), glowMaterial);
            const sphere2 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), glowMaterial);
            sphere1.position.copy(positions[i]);
            sphere2.position.copy(positions[j]);
            scene.add(sphere1, sphere2);
            glowSpheres.push(sphere1, sphere2);
        }
    }
}
