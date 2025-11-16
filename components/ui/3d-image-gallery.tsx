"use client"

import React, { Suspense, useEffect, useMemo, useRef, useState, createContext, useContext } from "react"
import * as THREE from "three"
// FIX: Import `extend` to manually register THREE.js components with react-three-fiber.
// This is necessary to resolve TypeScript errors where JSX intrinsic elements are not recognized.
import { Canvas, useFrame, extend } from "@react-three/fiber"
import {
  OrbitControls,
  Environment,
  Html,
  Plane,
  Sphere,
  Line,
} from "@react-three/drei"
import { Download, Heart, X, Play, Shuffle, ArrowLeft, ArrowRight } from "lucide-react"

// FIX: Manually extend react-three-fiber with necessary THREE.js components
// to resolve JSX intrinsic element type errors.
extend({
  group: THREE.Group,
  meshBasicMaterial: THREE.MeshBasicMaterial,
  meshStandardMaterial: THREE.MeshStandardMaterial,
  ambientLight: THREE.AmbientLight,
  pointLight: THREE.PointLight,
});

/**
 * Single-file Stellar Card Gallery with Algorithm Visualizations
 * Chapters: Linked List, Tree Traversal
 */

/* =========================
   Data Structures
   ========================= */

type Card = {
  id: string
  imageUrl: string
  alt: string
  title: string
  value?: number // Optional value for sorting
}

type TreeNode = {
    card: Card;
    left: TreeNode | null;
    right: TreeNode | null;
    id: string; // for key prop
}


/* =========================
   Card Context
   ========================= */

type Chapter = "linked-list" | "tree";
type LinkedListSection = "traversal" | "sorting";

type CardContextType = {
  selectedCard: Card | null
  setSelectedCard: (card: Card | null) => void
  cards: Card[]
  viewMode: "galaxy" | "list" | "tree"
  setViewMode: (mode: "galaxy" | "list" | "tree") => void
  linkedList: Card[]
  setLinkedList: (list: Card[]) => void
  treeData: TreeNode | null
  setTreeData: (tree: TreeNode | null) => void
  isAnimating: boolean
  setIsAnimating: (isAnimating: boolean) => void
  highlightedNodeId: string | string[] | null
  setHighlightedNodeId: (id: string | string[] | null) => void
  highlightedCodeLine: number | null
  setHighlightedCodeLine: (line: number | null) => void
  chapter: Chapter
  setChapter: (chapter: Chapter) => void
  linkedListSection: LinkedListSection
  setLinkedListSection: (section: LinkedListSection) => void
}

const CardContext = createContext<CardContextType | undefined>(undefined)

function useCard() {
  const ctx = useContext(CardContext)
  if (!ctx) throw new Error("useCard must be used within CardProvider")
  return ctx
}

function CardProvider({ children }: { children: React.ReactNode }) {
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)
  const [viewMode, setViewMode] = useState<"galaxy" | "list" | "tree">("galaxy")
  const [linkedList, setLinkedList] = useState<Card[]>([])
  const [treeData, setTreeData] = useState<TreeNode | null>(null);
  const [isAnimating, setIsAnimating] = useState(false)
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | string[] | null>(null)
  const [highlightedCodeLine, setHighlightedCodeLine] = useState<number | null>(null)
  const [chapter, setChapter] = useState<Chapter>("linked-list");
  const [linkedListSection, setLinkedListSection] = useState<LinkedListSection>("traversal");

  const cards: Card[] = [
    { id: "1", imageUrl: "https://i.ibb.co/4ZWcP12/1.png", alt: "Elegant Invitation", title: "Elegant Invitation" },
    { id: "2", imageUrl: "https://i.ibb.co/TMbhBRc/2.png", alt: "Modern Design", title: "Modern Design" },
    { id: "3", imageUrl: "https://i.ibb.co/spXBFdS/3.png", alt: "Vintage Style", title: "Vintage Style" },
    { id: "4", imageUrl: "https://i.ibb.co/N2TCN0b/4.png", alt: "Minimalist", title: "Minimalist" },
    { id: "5", imageUrl: "https://i.ibb.co/jZkh6q1/5.png", alt: "Floral Design", title: "Floral Design" },
    { id: "6", imageUrl: "https://i.ibb.co/6cc7mks/6.png", alt: "Geometric", title: "Geometric" },
    { id: "7", imageUrl: "https://i.ibb.co/bjV35jN/7.png", alt: "Luxury Gold", title: "Luxury Gold" },
    { id: "8", imageUrl: "https://i.ibb.co/PZ7WLs7/8.png", alt: "Rustic Style", title: "Rustic Style" },
    { id: "9", imageUrl: "https://i.ibb.co/qLR5bQR/9.png", alt: "Dark Modern", title: "Dark Modern" },
    { id: "10", imageUrl: "https://i.ibb.co/PdNhw3K/10.png", alt: "Colorful Party", title: "Colorful Party" },
    { id: "11", imageUrl: "https://i.ibb.co/zWpN1nq/11.png", alt: "Geometric", title: "Geometric" },
    { id: "12", imageUrl: "https://i.ibb.co/fVYnCXg/12.png", alt: "Luxury Gold", title: "Luxury Gold" },
    { id: "13", imageUrl: "https://i.ibb.co/1G6jZWc/13.png", alt: "Rustic Style", title: "Rustic Style" },
    { id: "14", imageUrl: "https://i.ibb.co/xKG7m90/14.png", alt: "Dark Modern", title: "Dark Modern" },
    { id: "15", imageUrl: "https://i.ibb.co/7dJzR3x/15.png", alt: "Colorful Party", title: "Colorful Party" },
  ]
  
  const value = {
    selectedCard, setSelectedCard, cards,
    viewMode, setViewMode,
    linkedList, setLinkedList,
    treeData, setTreeData,
    isAnimating, setIsAnimating,
    highlightedNodeId, setHighlightedNodeId,
    highlightedCodeLine, setHighlightedCodeLine,
    chapter, setChapter,
    linkedListSection, setLinkedListSection,
  }

  return <CardContext.Provider value={value}>{children}</CardContext.Provider>
}

/* =========================
   Starfield Background
   ========================= */

function StarfieldBackground() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mountRef.current) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x000000, 1)
    mountRef.current.appendChild(renderer.domElement)

    const starsGeometry = new THREE.BufferGeometry()
    const starsCount = 10000
    const positions = new Float32Array(starsCount * 3)
    for (let i = 0; i < starsCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2000
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2000
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2000
    }
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.7, sizeAttenuation: true })
    const stars = new THREE.Points(starsGeometry, starsMaterial)
    scene.add(stars)

    camera.position.z = 10

    let animationId = 0
    const animate = () => {
      animationId = requestAnimationFrame(animate)
      stars.rotation.y += 0.0001
      stars.rotation.x += 0.00005
      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      cancelAnimationFrame(animationId)
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
      starsGeometry.dispose()
      starsMaterial.dispose()
    }
  }, [])

  return <div ref={mountRef} className="fixed top-0 left-0 w-full h-full z-0 bg-black" />
}

/* =========================
   Floating Card
   ========================= */

function FloatingCard({
  card,
  position,
}: {
  card: Card
  position: { x: number; y: number; z: number }
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const { setSelectedCard, isAnimating, highlightedNodeId } = useCard()
  
  const isHighlighted = isAnimating && (
      typeof highlightedNodeId === 'string' 
      ? highlightedNodeId === card.id 
      : Array.isArray(highlightedNodeId) && highlightedNodeId.includes(card.id)
  );

  useFrame(({ camera }) => {
    if (groupRef.current) {
      groupRef.current.lookAt(camera.position)
    }
  })

  const handleClick = (e: any) => {
    e.stopPropagation()
    if (!isAnimating) {
        setSelectedCard(card)
    }
  }
  const handlePointerOver = (e: any) => {
    e.stopPropagation()
    if (!isAnimating) {
        setHovered(true)
        document.body.style.cursor = "pointer"
    }
  }
  const handlePointerOut = (e: any) => {
    e.stopPropagation()
    if (!isAnimating) {
        setHovered(false)
        document.body.style.cursor = "auto"
    }
  }

  return (
    <group ref={groupRef} position={[position.x, position.y, position.z]}>
      <Plane
        ref={meshRef}
        args={[4.5, 6]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshBasicMaterial transparent opacity={0} />
      </Plane>

      <Html
        transform
        distanceFactor={10}
        position={[0, 0, 0.01]}
        style={{
          transition: "all 0.3s ease",
          transform: hovered || isHighlighted ? "scale(1.15)" : "scale(1)",
          pointerEvents: "none",
        }}
      >
        <div
          className="relative w-40 h-52 rounded-lg overflow-hidden shadow-2xl bg-[#1F2121] p-3 select-none"
          style={{
            boxShadow: isHighlighted 
              ? "0 0 30px rgba(255, 223, 0, 0.8), 0 0 50px rgba(255, 223, 0, 0.6)"
              : hovered
              ? "0 25px 50px rgba(49, 184, 198, 0.5), 0 0 30px rgba(49, 184, 198, 0.3)"
              : "0 15px 30px rgba(0, 0, 0, 0.6)",
            border: isHighlighted
              ? "2px solid rgba(255, 223, 0, 0.9)"
              : hovered ? "2px solid rgba(49, 184, 198, 0.5)" : "1px solid rgba(255, 255, 255, 0.1)",
             transition: "all 0.3s ease",
          }}
        >
          {card.value !== undefined && (
            <div className="absolute top-1.5 right-1.5 bg-cyan-500 rounded-full w-7 h-7 flex items-center justify-center text-white font-bold text-xs shadow-lg z-10 border-2 border-gray-800">
                {card.value}
            </div>
          )}
          <img
            src={card.imageUrl || "/placeholder.svg"}
            alt={card.alt}
            className="w-full h-40 object-cover rounded-md"
            loading="lazy"
            draggable={false}
          />
          <div className="mt-1 text-center">
            <p className="text-white text-xs font-medium truncate">{card.title}</p>
          </div>
        </div>
      </Html>
    </group>
  )
}

/* =========================
   Card Modal
   ========================= */

function CardModal() {
  const { selectedCard, setSelectedCard } = useCard()
  const [isFavorited, setIsFavorited] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (selectedCard) {
      setIsFavorited(false);
    }
  }, [selectedCard]);

  if (!selectedCard) return null

  const handleMouseMove: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = (y - centerY) / 15
    const rotateY = (centerX - x) / 15
    cardRef.current.style.transition = "transform 0.1s linear"
    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
  }

  const handleMouseLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = "transform 0.5s ease-out"
      cardRef.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)"
    }
  }

  const toggleFavorite = () => setIsFavorited((v) => !v)
  const handleClose = () => setSelectedCard(null)
  const handleBackdropClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (e.target === e.currentTarget) handleClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={handleBackdropClick}>
      <div className="relative max-w-md w-full mx-4">
        <button onClick={handleClose} className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10">
          <X className="w-8 h-8" />
        </button>

        <div style={{ perspective: "1000px" }} className="w-full">
          <div
            ref={cardRef}
            className="relative cursor-pointer rounded-[16px] bg-[#1F2121] p-4 transition-all duration-500 ease-out w-full"
            style={{
              transformStyle: "preserve-3d",
              boxShadow:
                "rgba(0, 0, 0, 0.01) 0px 520px 146px 0px, rgba(0, 0, 0, 0.04) 0px 333px 133px 0px, rgba(0, 0, 0, 0.26) 0px 83px 83px 0px, rgba(0, 0, 0, 0.29) 0px 21px 46px 0px",
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <div className="relative w-full mb-4" style={{ aspectRatio: "3 / 4" }}>
              <img
                loading="lazy"
                className="absolute inset-0 h-full w-full rounded-[16px] bg-[#000000] object-cover"
                alt={selectedCard.alt}
                src={selectedCard.imageUrl || "/placeholder.svg"}
                style={{ boxShadow: "rgba(0, 0, 0, 0.05) 0px 5px 6px 0px", opacity: 1 }}
              />
            </div>

            <h3 className="text-white text-lg font-semibold mb-4 text-center">{selectedCard.title}</h3>

            <div className="flex gap-2">
              <button
                type="button"
                className="inline-flex h-9 flex-1 items-center justify-center rounded-lg text-base font-medium text-black outline-none transition duration-300 ease-out hover:opacity-80 active:scale-[0.97]"
                style={{ backgroundColor: "#31b8c6" }}
              >
                <div className="flex items-center gap-1.5">
                  <Download className="h-4 w-4" strokeWidth={1.8} />
                  <span>Download</span>
                </div>
              </button>
              <button
                type="button"
                onClick={toggleFavorite}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-black outline-none transition duration-300 ease-out hover:opacity-80 active:scale-[0.97]"
                style={{ backgroundColor: "#31b8c6" }}
              >
                <Heart className="h-4 w-4" strokeWidth={1.8} fill={isFavorited ? "currentColor" : "none"} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* =========================
   Card Scene (Galaxy / List / Tree)
   ========================= */

function getTreeNodesAndPositions(root: TreeNode | null): { nodes: Card[], positions: Record<string, {x:number, y:number, z:number}>, connections: [string, string][] } {
    const nodes: Card[] = [];
    const positions: Record<string, {x:number, y:number, z:number}> = {};
    const connections: [string, string][] = [];
    if (!root) return { nodes, positions, connections };

    const traverse = (node: TreeNode | null, x: number, y: number, depth: number) => {
        if (!node) return;

        const horizontalSpacing = 20 / Math.pow(2, depth);

        nodes.push(node.card);
        positions[node.id] = { x, y, z: 0 };
        
        if (node.left) {
            connections.push([node.id, node.left.id]);
            traverse(node.left, x - horizontalSpacing, y - 8, depth + 1);
        }
        if (node.right) {
            connections.push([node.id, node.right.id]);
            traverse(node.right, x + horizontalSpacing, y - 8, depth + 1);
        }
    };
    
    traverse(root, 0, 10, 0);
    return { nodes, positions, connections };
}


function CardScene() {
  const { cards, viewMode, linkedList, treeData } = useCard();
  
  const { sceneNodes, cardPositions, connections } = useMemo(() => {
    let sceneNodes: Card[] = [];
    let cardPositions: Record<string, { x: number; y: number; z: number }> = {};
    let connections: [string, string][] = [];

    if (viewMode === 'galaxy') {
        sceneNodes = cards;
        const positions: { x: number; y: number; z: number }[] = []
        const goldenRatio = (1 + Math.sqrt(5)) / 2
        for (let i = 0; i < cards.length; i++) {
          const y = 1 - (i / (cards.length - 1)) * 2
          const radiusAtY = Math.sqrt(1 - y * y)
          const theta = (2 * Math.PI * i) / goldenRatio
          const x = Math.cos(theta) * radiusAtY
          const z = Math.sin(theta) * radiusAtY
          const layerRadius = 12 + (i % 3) * 4
          positions.push({ x: x * layerRadius, y: y * layerRadius, z: z * layerRadius })
        }
        positions.forEach((pos, i) => cardPositions[cards[i].id] = pos);

    } else if (viewMode === 'list') {
        sceneNodes = linkedList;
        const rowLength = 7;
        const spacingX = 6;
        const spacingY = 8;
        for (let i = 0; i < linkedList.length; i++) {
            const x = (i % rowLength) * spacingX - ((rowLength-1)*spacingX)/2;
            const y = -Math.floor(i / rowLength) * spacingY + spacingY/2;
            cardPositions[linkedList[i].id] = { x, y, z: 0 };
        }
        if (linkedList.length > 1) {
            for (let i = 0; i < linkedList.length - 1; i++) {
                connections.push([linkedList[i].id, linkedList[i+1].id]);
            }
        }
    } else if (viewMode === 'tree') {
        const { nodes, positions, connections: treeConnections } = getTreeNodesAndPositions(treeData);
        sceneNodes = nodes;
        cardPositions = positions;
        connections = treeConnections;
    }
    
    return { sceneNodes, cardPositions, connections };
  }, [viewMode, cards, linkedList, treeData]);

  return (
    <>
      {viewMode === 'galaxy' && (
        <>
            <Sphere args={[2, 32, 32]} position={[0, 0, 0]}><meshStandardMaterial color="#1a1a2e" transparent opacity={0.15} wireframe /></Sphere>
            <Sphere args={[12, 32, 32]} position={[0, 0, 0]}><meshStandardMaterial color="#31b8c6" transparent opacity={0.05} wireframe /></Sphere>
            <Sphere args={[16, 32, 32]} position={[0, 0, 0]}><meshStandardMaterial color="#31b8c6" transparent opacity={0.03} wireframe /></Sphere>
            <Sphere args={[20, 32, 32]} position={[0, 0, 0]}><meshStandardMaterial color="#31b8c6" transparent opacity={0.02} wireframe /></Sphere>
        </>
      )}

      {sceneNodes.map((card) => (
        <FloatingCard key={card.id} card={card} position={cardPositions[card.id]} />
      ))}

      {connections.map(([startId, endId], i) => {
          const startPos = cardPositions[startId];
          const endPos = cardPositions[endId];
          if (!startPos || !endPos) return null;
          return (
            <Line
                key={`line-${i}`}
                points={[new THREE.Vector3(startPos.x, startPos.y, startPos.z), new THREE.Vector3(endPos.x, endPos.y, endPos.z)]}
                color="#31b8c6"
                lineWidth={1.5}
                dashed={viewMode === 'list'}
                dashScale={10}
                gapSize={5}
            />
          )
      })}
    </>
  )
}

/* =========================
   Algorithm Controls
   ========================= */

function buildTreeFromCards(cards: Card[]): TreeNode | null {
    if (cards.length === 0) return null;

    const build = (arr: Card[]): TreeNode | null => {
        if (arr.length === 0) return null;
        const mid = Math.floor(arr.length / 2);
        const card = arr[mid];
        const node: TreeNode = {
            card,
            id: card.id,
            left: build(arr.slice(0, mid)),
            right: build(arr.slice(mid + 1)),
        };
        return node;
    }
    return build(cards);
}

function AlgorithmControls() {
    const { 
        cards, setViewMode, chapter, linkedListSection, setLinkedListSection,
        setLinkedList, setTreeData, isAnimating, setIsAnimating, linkedList, treeData, 
        setHighlightedNodeId, highlightedCodeLine, setHighlightedCodeLine 
    } = useCard();
    const animationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const linkedListCode = [
      'let node = head;', // 0
      'while (node != null) {', // 1
      '  visit(node);', // 2
      '  node = node.next;', // 3
      '}', // 4
    ];

    const linkedListSortCode = [
        'for i from 0 to n-1:', // 0
        '  for j from 0 to n-i-2:', // 1
        '    if arr[j].val < arr[j+1].val:', // 2
        '      swap(arr[j], arr[j+1])', // 3
    ];
    
    const treeTraversalCode = [
      'function inOrder(node) {', // 0
      '  if (node === null) return;', // 1
      '  inOrder(node.left);', // 2
      '  visit(node);', // 3
      '  inOrder(node.right);', // 4
      '}', // 5
    ]

    const isLinkedList = chapter === 'linked-list';
    const code = isLinkedList 
        ? (linkedListSection === 'traversal' ? linkedListCode : linkedListSortCode)
        : treeTraversalCode;
    const title = isLinkedList 
        ? (linkedListSection === 'traversal' ? 'Linked List: Traversal' : 'Linked List: Sort (Large to Small)')
        : 'Tree Traversal (In-Order)';
    
    const stopAnimation = () => {
        setIsAnimating(false);
        if (animationTimeoutRef.current) {
            clearTimeout(animationTimeoutRef.current);
        }
        setHighlightedNodeId(null);
        setHighlightedCodeLine(null);
    }
    
    useEffect(() => {
        return () => stopAnimation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chapter, linkedListSection]);

    const handleRandomize = () => {
        stopAnimation();
        const shuffled = [...cards].sort(() => Math.random() - 0.5);
        if (chapter === 'linked-list') {
            if (linkedListSection === 'sorting') {
                const listWithValues = shuffled.map(c => ({...c, value: Math.floor(Math.random() * 100) + 1}));
                setLinkedList(listWithValues);
            } else {
                 setLinkedList(shuffled);
            }
            setViewMode('list');
        } else {
            const tree = buildTreeFromCards(shuffled);
            setTreeData(tree);
            setViewMode('tree');
        }
    };
    
    const runLinkedListAnimation = () => {
        setIsAnimating(true);
        let currentNodeIndex = -1;

        const step = () => {
            const isStarting = currentNodeIndex === -1;
            const isLooping = currentNodeIndex >= 0 && currentNodeIndex < linkedList.length;
            const isEnding = currentNodeIndex === linkedList.length;

            if (isStarting) {
                setHighlightedCodeLine(0);
                animationTimeoutRef.current = setTimeout(() => {
                    currentNodeIndex++;
                    setHighlightedNodeId(linkedList[currentNodeIndex].id);
                    step();
                }, 700);
            } else if (isLooping) {
                 setHighlightedCodeLine(1);
                 animationTimeoutRef.current = setTimeout(() => {
                    setHighlightedCodeLine(2); // visit
                    animationTimeoutRef.current = setTimeout(() => {
                        setHighlightedCodeLine(3); // next
                        animationTimeoutRef.current = setTimeout(() => {
                            currentNodeIndex++;
                            setHighlightedNodeId(currentNodeIndex < linkedList.length ? linkedList[currentNodeIndex].id : null);
                            step();
                        }, 500);
                    }, 700);
                 }, 500);
            } else if (isEnding) {
                setHighlightedCodeLine(1);
                animationTimeoutRef.current = setTimeout(() => {
                    setHighlightedCodeLine(4);
                     animationTimeoutRef.current = setTimeout(stopAnimation, 1000);
                }, 500);
            }
        }
        step();
    }

    const runSortAnimation = () => {
        setIsAnimating(true);
        let list = [...linkedList];
        let n = list.length;
        let i = 0;
        let j = 0;

        const sortStep = () => {
            if (i >= n - 1) {
                stopAnimation();
                return;
            }
            setHighlightedCodeLine(0); // Outer loop
            
            if (j >= n - i - 1) {
                i++;
                j = 0;
                setHighlightedNodeId(null);
                animationTimeoutRef.current = setTimeout(sortStep, 300);
                return;
            }
            
            setHighlightedCodeLine(1); // Inner loop
            setHighlightedNodeId([list[j].id, list[j + 1].id]);
            
            animationTimeoutRef.current = setTimeout(() => {
                setHighlightedCodeLine(2); // Comparison
                
                animationTimeoutRef.current = setTimeout(() => {
                    // Sorting large to small
                    if ((list[j].value || 0) < (list[j + 1].value || 0)) {
                        setHighlightedCodeLine(3); // Swap
                        [list[j], list[j + 1]] = [list[j + 1], list[j]];
                        setLinkedList([...list]);
                        
                        animationTimeoutRef.current = setTimeout(() => {
                            j++;
                            sortStep();
                        }, 600);
                    } else {
                        j++;
                        animationTimeoutRef.current = setTimeout(sortStep, 500);
                    }
                }, 600);
            }, 500);
        };
        sortStep();
    }
    
    const runTreeAnimation = () => {
        if (!treeData) return;
        setIsAnimating(true);
        const steps: { line: number, nodeId: string | null, duration: number }[] = [];
        
        function generateSteps(node: TreeNode | null) {
            steps.push({ line: 0, nodeId: node?.id || null, duration: 300 }); // function inOrder(node)
            steps.push({ line: 1, nodeId: node?.id || null, duration: 400 }); // if (node === null) return;
            if (node === null) return;
            
            steps.push({ line: 2, nodeId: node.id, duration: 500 }); // inOrder(node.left)
            generateSteps(node.left);
            
            steps.push({ line: 3, nodeId: node.id, duration: 700 }); // visit(node)
            
            steps.push({ line: 4, nodeId: node.id, duration: 500 }); // inOrder(node.right)
            generateSteps(node.right);
            
            steps.push({ line: 5, nodeId: node.id, duration: 300 }); // }
        }
        
        generateSteps(treeData);
        steps.push({ line: -1, nodeId: null, duration: 1000 }); // End
        
        let currentStep = 0;
        const executeStep = () => {
            if (currentStep >= steps.length) {
                stopAnimation();
                return;
            }
            
            const { line, nodeId, duration } = steps[currentStep];
            setHighlightedCodeLine(line < 0 ? null : line);
            if (line === 3) { // visit
                 setHighlightedNodeId(nodeId);
            }
           
            
            currentStep++;
            animationTimeoutRef.current = setTimeout(executeStep, duration);
        };
        
        executeStep();
    }

    const handleRun = () => {
        if (isAnimating) {
            stopAnimation();
            return;
        }
        if (chapter === 'linked-list') {
            if (linkedList.length === 0) return;
            if (linkedListSection === 'sorting') runSortAnimation();
            else runLinkedListAnimation();
        } else {
            if (!treeData) return;
            runTreeAnimation();
        }
    };
    
    const handlePrevSection = () => setLinkedListSection('traversal');
    const handleNextSection = () => setLinkedListSection('sorting');

    const isRunDisabled = chapter === 'linked-list' ? linkedList.length === 0 : !treeData;

    return (
        <div className="absolute bottom-4 left-4 z-20 text-white p-4 max-w-sm w-full rounded-lg bg-black/50 backdrop-blur-sm border border-gray-700">
            <h2 className="text-lg font-bold mb-2 text-cyan-400">{title}</h2>
            
            {chapter === 'linked-list' && (
                <div className="flex justify-between items-center mb-2 p-1 bg-gray-900/50 rounded-md">
                    <button onClick={handlePrevSection} disabled={linkedListSection === 'traversal'} className="p-1 rounded-full disabled:text-gray-600 disabled:cursor-not-allowed text-cyan-400 hover:bg-white/10 transition-colors">
                        <ArrowLeft size={18}/>
                    </button>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                        {linkedListSection === 'traversal' ? 'Section 1: Traversal' : 'Section 2: Sorting'}
                    </p>
                    <button onClick={handleNextSection} disabled={linkedListSection === 'sorting'} className="p-1 rounded-full disabled:text-gray-600 disabled:cursor-not-allowed text-cyan-400 hover:bg-white/10 transition-colors">
                        <ArrowRight size={18}/>
                    </button>
                </div>
            )}

            <div className="bg-gray-900/70 p-3 rounded-md mb-3 font-mono text-sm">
                {code.map((line, index) => (
                    <p key={index} className={`transition-colors duration-200 ${highlightedCodeLine === index ? 'bg-cyan-500/20 text-cyan-300 rounded px-2 py-0.5' : ''}`}>
                       <span className="select-none text-gray-500 mr-2">{index+1}</span>{line}
                    </p>
                ))}
            </div>
            <div className="flex gap-3">
                <button onClick={handleRandomize} className="flex items-center justify-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-md transition-colors w-full">
                    <Shuffle size={16} /> Randomize
                </button>
                 <button onClick={handleRun} disabled={isRunDisabled} className="flex items-center justify-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-md transition-colors w-full disabled:bg-gray-600 disabled:cursor-not-allowed">
                    <Play size={16} /> {isAnimating ? 'Stop' : 'Run'}
                </button>
            </div>
        </div>
    )
}

function ChapterControls() {
    const { chapter, setChapter, setIsAnimating, setHighlightedNodeId, setHighlightedCodeLine, setLinkedListSection } = useCard();
    
    const cleanUp = () => {
        setIsAnimating(false);
        setHighlightedNodeId(null);
        setHighlightedCodeLine(null);
    }
    
    const handleNext = () => {
        cleanUp();
        setChapter('tree');
    }
    
    const handlePrev = () => {
        cleanUp();
        setChapter('linked-list');
        setLinkedListSection('traversal');
    }

    return (
        <div className="absolute top-4 left-4 z-20 text-white max-w-md">
            <h1 className="text-2xl font-bold mb-2">3D Algorithm Gallery</h1>
            <p className="text-sm opacity-70 mb-3">An interactive visualization of data structures.</p>
            {chapter === 'linked-list' ? (
                 <button onClick={handleNext} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors">
                     Next Chapter: Tree Traversal <ArrowRight size={16} />
                 </button>
            ) : (
                <button onClick={handlePrev} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors">
                    <ArrowLeft size={16} /> Previous Chapter: Linked List
                </button>
            )}
        </div>
    )
}


/* =========================
   Page/Component Export
   ========================= */

export default function StellarCardGallerySingle() {
  return (
    <CardProvider>
      <div className="w-full h-screen relative overflow-hidden bg-black">
        <StarfieldBackground />

        <Canvas
          camera={{ position: [0, 0, 45], fov: 60 }}
          className="absolute inset-0 z-10"
        >
          <Suspense fallback={null}>
            <Environment preset="night" />
            <ambientLight intensity={0.4} />
            <pointLight position={[10, 10, 10]} intensity={0.6} />
            <pointLight position={[-10, -10, -10]} intensity={0.3} />
            <CardScene />
            <OrbitControls
              enablePan
              enableZoom
              enableRotate
              minDistance={5}
              maxDistance={80}
              autoRotate={false}
              rotateSpeed={0.5}
              zoomSpeed={1.2}
              panSpeed={0.8}
              target={[0, 0, 0]}
            />
          </Suspense>
        </Canvas>

        <CardModal />
        
        <ChapterControls />
        <AlgorithmControls />
      </div>
    </CardProvider>
  )
}
