import React, { Fragment } from "react"
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Transition,
} from "@headlessui/react"
import HamburgerIcon from "../icons/HamburgerIcon"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { JobTimeType } from "@/types/jobs"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { UserType } from "@/types/users"
import { APP_LINK_PATH } from "@/lib/appStore"

interface Props {
  isBarOpen: boolean
  handleBar: () => void
  handleSign: () => void
}

const DropDownMenu = ({ href, label }: { href: string; label: string }) => {
  const pathname = usePathname()
  const baseHref = href.split("?")[0]
  const isActive = pathname.includes(baseHref)

  return (
    <MenuItem>
      <Link
        href={href}
        className={`w-full py-2 font-semibold ${isActive && "text-main"}`}
      >
        {label}
      </Link>
    </MenuItem>
  )
}

const MobileDropDown = ({ handleBar, handleSign }: Props) => {
  const { data } = useSession()
  const { data: user } = useQuery({
    ...queries.users.detail(),
    enabled: !!data?.user,
  })

  return (
    <Menu as={Fragment}>
      {({ open }) => (
        <>
          <MenuButton
            className="flex focus:outline-none lg:hidden"
            onClick={handleBar}
          >
            <HamburgerIcon className="h-7 w-7 text-dimgray" />
          </MenuButton>
          <Transition
            show={open}
            enter="transition-opacity duration-500"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <MenuItems
              static
              className="mobile-dropdown absolute -left-3 top-8 z-30 mt-3 flex w-screen flex-col gap-3 bg-white p-4 shadow-sm focus:outline-none"
            >
              <DropDownMenu
                href={`/jobs?jobTimeType=${JobTimeType.FULL_TIME}`}
                label="채용"
              />
              <DropDownMenu href="/competitions" label="콩쿠르" />
              <DropDownMenu href="/posts" label="나눔" />
              <DropDownMenu href="/lessons" label="레슨" />
              <DropDownMenu href="/performances" label="공연" />
              <DropDownMenu href="/news" label="뉴스" />
              <DropDownMenu href="/inquiry" label="문의" />
              <div className="mx-auto my-4 w-full border-b-[1px] border-whitesmoke" />
              <DropDownMenu href="/my-profile" label="내 정보" />
              {user?.type === UserType.ADMIN && (
                <DropDownMenu href="/admin" label="관리자" />
              )}
              {/* <DropDownMenu href="/my-activities" label="내 활동" /> */}
              <MenuItem>
                <a href={APP_LINK_PATH} className="flex w-full items-center gap-2 py-2 font-semibold text-main">
                  <Image src="/img/icons/icon-96x96.png" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-md" />
                  앱 다운로드
                </a>
              </MenuItem>

              <MenuItem>
                {data?.user ? (
                  <span
                    className="cursor-pointer py-2 font-bold"
                    onClick={handleSign}
                  >
                    로그아웃
                  </span>
                ) : (
                  <Link href="/auth/sign-in" className="w-full py-2 font-bold">
                    로그인
                  </Link>
                )}
              </MenuItem>
            </MenuItems>
          </Transition>
        </>
      )}
    </Menu>
  )
}

export default MobileDropDown
