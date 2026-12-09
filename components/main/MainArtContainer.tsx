"use client"

import { AdvertisementType } from "@/types/ads"
import Link from "next/link"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { Swiper, SwiperSlide } from "swiper/react"
import "swiper/css"
import { Pagination } from "swiper/modules"
import { AspectRatio } from "../ui/aspect-ratio"
import FallbackImage from "../common/FallbackImage"
import { fillConcertPosters, HOME_POSTER_MIN } from "@/lib/homePosters"

interface Props {
  type: AdvertisementType
  title: string
}

const ArtConatiner = ({ type, title }: Props) => {
  const { data: arts } = useSuspenseQuery({
    ...queries.ads.list(type),
  })
  // 공연 광고가 4개 미만이면 진행 중이고 조회수 높은 공연으로 나머지 칸을 채운다 (API 가 없거나 실패하면 광고만)
  const needsFill =
    type === AdvertisementType.CONCERT && (arts?.length ?? 0) < HOME_POSTER_MIN
  const { data: popular } = useQuery({
    ...queries.performances.popular(HOME_POSTER_MIN),
    enabled: needsFill,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
  const posters = fillConcertPosters(
    arts ?? [],
    needsFill ? (popular ?? []) : [],
  )

  return (
    <section className="my-12 md:my-16">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold">{title}</h3>
        <Link href="/performances">
          <h5 className="font-bold text-silver">더보기</h5>
        </Link>
      </div>
      {/*  Desktop Art Section */}
      <div className="mt-4 hidden grid-cols-2 gap-8 md:grid md:grid-cols-4">
        {posters.map((poster, index) => (
          <Link
            key={poster.key}
            href={poster.href}
            target={poster.external ? "_blank" : undefined}
            className={`${
              index < 2 ? "block" : index < 4 ? "hidden md:block" : "hidden"
            }`}
          >
            <AspectRatio ratio={2 / 3} className="relative cursor-pointer">
              <FallbackImage
                src={poster.imageUrl}
                alt={poster.title || "art_image"}
                fill
                priority
                quality={100}
                sizes="(max-width: 1024px) 200px 300px (min-width: 1024px) 224px, 336px"
                className="rounded-md"
              />
            </AspectRatio>
          </Link>
        ))}
      </div>
      {/*  Mobile Art Section */}
      <div className="mt-4 flex overflow-x-auto md:hidden">
        <Swiper spaceBetween={10} slidesPerView="auto" modules={[Pagination]}>
          {posters.map(poster => (
            <SwiperSlide key={poster.key} style={{ width: "200px" }}>
              <Link
                href={poster.href}
                target={poster.external ? "_blank" : undefined}
              >
                <AspectRatio ratio={2 / 3} className="relative cursor-pointer">
                  <FallbackImage
                    src={poster.imageUrl}
                    alt={poster.title || "art_image"}
                    fill
                    priority
                    sizes="(max-width: 1024px) 200px 300px, (min-width: 768px) and (max-width: 1024px) 200px, 198px 280px"
                    className="rounded-md"
                  />
                </AspectRatio>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}

export default ArtConatiner
