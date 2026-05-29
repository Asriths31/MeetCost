import React from 'react';
import type { Recommendation } from '../../types';
import { FiCheckCircle, FiAlertTriangle, FiXCircle } from 'react-icons/fi';

interface RecommendationCardProps {
  recommendation: Recommendation;
  totalCost: number;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  totalCost,
}) => {
  const { score, label, text } = recommendation;

  const styles = {
    green: {
      bg: 'bg-green-50/40 border-green-200 border-l-4 border-l-success shadow-sm',
      text: 'text-green-800',
      badge: 'bg-success text-white',
      badgeText: 'Proceed',
      icon: <FiCheckCircle className="text-success text-2xl shrink-0" />,
      progress: 'bg-success',
    },
    yellow: {
      bg: 'bg-yellow-50/40 border-yellow-200 border-l-4 border-l-warning shadow-sm',
      text: 'text-yellow-800',
      badge: 'bg-warning text-white',
      badgeText: 'Optimize',
      icon: <FiAlertTriangle className="text-warning text-2xl shrink-0" />,
      progress: 'bg-warning',
    },
    red: {
      bg: 'bg-red-50/40 border-red-200 border-l-4 border-l-danger shadow-sm',
      text: 'text-red-800',
      badge: 'bg-danger text-white',
      badgeText: 'Rethink',
      icon: <FiXCircle className="text-danger text-2xl shrink-0" />,
      progress: 'bg-danger',
    },
  };

  const currentStyle = styles[label];

  return (
    <div className={`border rounded-xl p-5 transition-all ${currentStyle.bg}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {currentStyle.icon}
          <div>
            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${currentStyle.badge}`}>
              {currentStyle.badgeText}
            </span>
            <h3 className="font-bold text-gray-900 mt-1 text-lg">Meeting Evaluation</h3>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 font-medium font-sans">Estimated Cost</p>
          <p className="text-xl font-bold text-gray-800">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
      </div>

      <p className="text-gray-750 mt-4 leading-relaxed font-medium text-sm">
        {text}
      </p>

      <div className="mt-5 border-t border-gray-200/50 pt-4">
        <div className="flex justify-between items-center text-sm mb-1.5">
          <span className="text-gray-600 font-medium">Agenda Quality Score</span>
          <span className="font-bold text-gray-800">{score}/100</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${currentStyle.progress}`}
            style={{ width: `${score}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {score >= 70
            ? 'Excellent! Agenda mentions specific decisions, blocker reviews, or incidents.'
            : score >= 30
            ? 'Moderate agenda. Could be more action-oriented. Define clear decision points.'
            : 'Weak agenda. Mostly generic status updates. Strongly consider updating via Email/Slack.'}
        </p>
      </div>
    </div>
  );
};

export default RecommendationCard;
