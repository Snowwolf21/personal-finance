'use client';

import type { Transaction } from '@/lib/types';
import { formatCurrency, formatDate, getAvatarUrl } from '@/lib/utils';
import { useState } from 'react';
import Image from 'next/image';

interface TransactionItemProps {
  transaction: Transaction;
  showCategory?: boolean;
}

export function AvatarImage({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const colors = [
    '#277C78', '#626070', '#82C9D7', '#826CB0', '#3F82B2',
    '#93674F', '#934F6F', '#7F9161', '#CAB361', '#BE6C49',
    '#97A0AC', '#597C7C', '#C94736', '#F2CDAC', '#98908B',
  ];
  const colorIndex =
    name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length;
  const bgColor = colors[colorIndex];

  if (failed) {
    return (
      <div
        aria-hidden="true"
        style={{
          width: '2.5rem',
          height: '2.5rem',
          borderRadius: '50%',
          background: bgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          fontFamily: 'inherit',
          fontSize: '0.7rem',
          fontWeight: 700,
          color: '#fff',
        }}
      >
        {initials}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={name}
      width={40}
      height={40}
      onError={() => setFailed(true)}
      style={{
        width: '2.5rem',
        height: '2.5rem',
        borderRadius: '50%',
        objectFit: 'cover',
        flexShrink: 0,
        display: 'block',
      }}
    />
  );
}

export default function TransactionItem({
  transaction,
  showCategory = true,
}: TransactionItemProps) {
  const { name, avatar, category, date, amount } = transaction;
  const isPositive = amount >= 0;
  const avatarSrc = getAvatarUrl(avatar);

  return (
    <div className="tx-row">
      <AvatarImage src={avatarSrc} name={name} />
      <div className="tx-info">
        <div className="tx-name">{name}</div>
        {showCategory && <div className="tx-category">{category}</div>}
      </div>
      <div className="tx-right">
        <div className={`tx-amount ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '+' : '-'}{formatCurrency(amount)}
        </div>
        <div className="tx-date">{formatDate(date)}</div>
      </div>
    </div>
  );
}
