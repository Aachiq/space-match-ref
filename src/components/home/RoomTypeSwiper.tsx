
"use client"
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { roomTypes } from '@/data';

import FramerMotion from '../common/FramerMotion';
import Link from 'next/link';

export default function RoomTypeSwiper() {
  return (
    <div>
      {/* Desktop Horizontal Swiper */}
          <div className="hidden md:block">
            <Swiper
              modules={[Navigation, Autoplay]}
              spaceBetween={24}
              slidesPerView="auto"
              navigation={true}
              autoplay={{
                delay: 4000,
                disableOnInteraction: false,
              }}
              className="room-types-swiper"
              style={{
                paddingBottom: '16px',
                '--swiper-navigation-color': '#000',
                '--swiper-navigation-size': '20px',
              } as any}
            >
              {roomTypes.map((roomType, index) => (
                <SwiperSlide key={roomType.id} style={{ width: '320px' }}>
                  <FramerMotion
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group cursor-pointer"
                  >
                    <Link href={`/category/${roomType.id}`}>
                      <div className="relative aspect-[4/3] overflow-hidden rounded-lg mb-4">
                        <img
                          src={roomType.image}
                          alt={roomType.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
                        <div className="absolute bottom-4 left-4 text-white">
                          <h3 className="font-serif text-xl mb-1 text-white font-bold">{roomType.name}</h3>
                          <p className="text-sm text-white/80">{roomType.description}</p>
                        </div>
                      </div>
                    </Link>
                  </FramerMotion>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          {/* Mobile Swiper */}
          <div className="md:hidden">
            <Swiper
              modules={[Pagination]}
              spaceBetween={16}
              slidesPerView={1.1}
              pagination={{ clickable: true }}
              className="room-types-mobile-swiper"
              style={{
                paddingBottom: '40px',
                '--swiper-pagination-color': '#000',
                '--swiper-pagination-bullet-inactive-color': '#999',
              } as any}
            >
              {roomTypes.map((roomType, index) => (
                <SwiperSlide key={roomType.id}>
                  <FramerMotion
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group cursor-pointer"
                  >
                    <Link href={`/category/${roomType.id}`}>
                      <div className="relative aspect-[16/9] overflow-hidden rounded-lg mb-4">
                        <img
                          src={roomType.image}
                          alt={roomType.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
                        <div className="absolute bottom-4 left-4 text-white">
                          <h3 className="font-serif text-xl mb-1 text-white">{roomType.name}</h3>
                          <p className="text-sm text-white/80">{roomType.description}</p>
                        </div>
                      </div>
                    </Link>
                  </FramerMotion>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
    </div>
  )
}
